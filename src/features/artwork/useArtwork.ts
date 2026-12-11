import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  artworkPools,
  type ArtworkEntry,
  type ArtworkPlacement,
} from './artworkLibrary';

const pagePlacements = {
  home: ['homeHero', 'homeWorkout'],
  completedSession: ['completedSession'],
  plan: ['planHeader', 'planGoal'],
  exercises: ['exercisesHeader'],
  exerciseDetail: ['exerciseDetailHeader', 'exerciseNotes'],
  muscleGroup: ['muscleGroupHeader'],
  progress: ['progressHeader', 'progressRecord'],
  account: ['accountStandalone'],
} as const satisfies Record<string, readonly ArtworkPlacement[]>;

type ArtworkPage = keyof typeof pagePlacements;
type PageSelection<P extends ArtworkPage> = {
  [K in (typeof pagePlacements)[P][number]]: ArtworkEntry;
};
type Bag = { remaining: number[]; last: number | null };
const bags = new Map<ArtworkPlacement, Bag>();
let previousPageHeroes = new Set<string>();

function shuffle(count: number, last: number | null): number[] {
  const result = Array.from({ length: count }, (_, index) => index);
  for (let index = count - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  if (count > 1 && result[count - 1] === last) {
    [result[0], result[count - 1]] = [result[count - 1], result[0]];
  }
  return result;
}

function bagFor(placement: ArtworkPlacement): Bag {
  const bag = bags.get(placement) ?? { remaining: [], last: null };
  if (bag.remaining.length === 0) {
    bag.remaining = shuffle(artworkPools[placement].length, bag.last);
  }
  bags.set(placement, bag);
  return bag;
}

function selectPage<P extends ArtworkPage>(page: P): PageSelection<P> {
  const placements = pagePlacements[page];
  const pending = placements.map((placement) => ({
    placement,
    bag: bagFor(placement),
  }));
  const solve = (excludePrevious: boolean): number[] | null => {
    const visit = (
      position: number,
      heroes: Set<string>,
      sources: Set<number>,
      chosen: number[],
    ): number[] | null => {
      if (position === pending.length) return chosen;
      const { placement, bag } = pending[position];
      const unseen = [...bag.remaining].reverse();
      const previouslyShown = shuffle(
        artworkPools[placement].length,
        bag.last,
      ).filter((index) => !bag.remaining.includes(index));
      for (const index of [...unseen, ...previouslyShown]) {
        const art = artworkPools[placement][index];
        if (
          heroes.has(art.hero) ||
          sources.has(art.source) ||
          (excludePrevious && previousPageHeroes.has(art.hero))
        )
          continue;
        const result = visit(
          position + 1,
          new Set([...heroes, art.hero]),
          new Set([...sources, art.source]),
          [...chosen, index],
        );
        if (result) return result;
      }
      return null;
    };
    return visit(0, new Set(), new Set(), []);
  };

  const chosen = solve(true);
  if (!chosen)
    throw new Error(
      `Artwork pools for ${page} cannot avoid repeating visible or previous-page heroes.`,
    );

  const selection: Partial<Record<ArtworkPlacement, ArtworkEntry>> = {};
  const heroes = new Set<string>();
  pending.forEach(({ placement, bag }, position) => {
    const index = chosen[position];
    const art = artworkPools[placement][index];
    const unseenIndex = bag.remaining.indexOf(index);
    if (unseenIndex !== -1) bag.remaining.splice(unseenIndex, 1);
    bag.last = index;
    selection[placement] = art;
    heroes.add(art.hero);
  });
  previousPageHeroes = heroes;
  return selection as PageSelection<P>;
}

export function usePageArtwork<P extends ArtworkPage>(
  page: P,
  enabled = true,
): PageSelection<P> {
  const [selection, setSelection] = useState<PageSelection<P>>(
    () =>
      Object.fromEntries(
        pagePlacements[page].map((placement) => [
          placement,
          artworkPools[placement][0],
        ]),
      ) as PageSelection<P>,
  );
  useFocusEffect(
    useCallback(() => {
      if (enabled) setSelection(selectPage(page));
    }, [page, enabled]),
  );
  return selection;
}
