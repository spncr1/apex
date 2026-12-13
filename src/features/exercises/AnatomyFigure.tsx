import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { ElectricFrame } from '../../components/ElectricFrame';
import { type ReactNode, useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Path } from 'react-native-svg';

import bodyPaths from '../../../assets/anatomy/realistic-paths.json';
import { colors, radii, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import type { MuscleSubdivisionRow } from '../../types/database';

type BodyView = 'front' | 'back';
type RegionKey = keyof typeof bodyPaths.regions;
type AnatomyPath = {
  id: string;
  name: string;
  path: string;
  bounds: number[] | null;
};
type ViewRegion = { parts: readonly string[]; focus: string };
type GroupRegion = {
  front?: ViewRegion;
  back?: ViewRegion;
  preferred?: BodyView;
};
type SubdivisionRule = { names: readonly string[]; parts: readonly string[] };

const groupRegions: Record<string, GroupRegion> = {
  abs: {
    front: {
      parts: ['front-abs-rectus', 'front-abs-obliques'],
      focus: '205 270 390 445',
    },
  },
  back: {
    back: {
      parts: ['back-traps', 'back-lats', 'back-lower-back'],
      focus: '190 170 420 510',
    },
  },
  biceps: {
    front: {
      parts: ['front-biceps-long', 'front-biceps-short', 'front-brachialis'],
      focus: '175 235 450 420',
    },
  },
  calves: {
    back: {
      parts: ['back-calves-gastrocnemius', 'back-calves-soleus'],
      focus: '205 720 390 450',
    },
  },
  chest: {
    front: {
      parts: ['front-chest-upper', 'front-chest-mid', 'front-chest-lower'],
      focus: '210 230 380 350',
    },
  },
  forearms: {
    front: { parts: ['front-forearms-flexors'], focus: '155 295 490 470' },
    back: { parts: ['back-forearms-extensors'], focus: '155 290 490 470' },
  },
  glutes: {
    back: {
      parts: ['back-glutes-maximus', 'back-glutes-medius'],
      focus: '205 480 390 450',
    },
  },
  hamstrings: {
    back: {
      parts: ['back-hamstrings-medial', 'back-hamstrings-lateral'],
      focus: '210 560 380 480',
    },
  },
  lats: {
    back: {
      parts: ['back-lats'],
      focus: '205 275 390 415',
    },
  },
  legs: {
    front: {
      parts: [
        'front-hip-flexors',
        'front-adductors',
        'front-quadriceps',
        'front-shins',
      ],
      focus: '190 510 420 660',
    },
    back: {
      parts: [
        'back-glutes-maximus',
        'back-hamstrings',
        'back-calves-gastrocnemius',
        'back-calves-soleus',
      ],
      focus: '190 505 420 665',
    },
  },
  'lower back': {
    back: {
      parts: ['back-lower-back-erectors'],
      focus: '230 245 340 460',
    },
  },
  quadriceps: {
    front: { parts: ['front-quadriceps'], focus: '205 525 390 530' },
  },
  shoulders: {
    front: {
      parts: ['front-shoulders-anterior', 'front-shoulders-medial'],
      focus: '175 220 450 400',
    },
    back: { parts: ['back-shoulders-posterior'], focus: '175 220 450 400' },
  },
  triceps: {
    back: {
      parts: [
        'back-triceps-long',
        'back-triceps-lateral',
        'back-triceps-medial',
      ],
      focus: '175 235 450 420',
    },
  },
  'upper back': {
    back: {
      parts: ['back-traps', 'back-lats'],
      focus: '185 170 430 455',
    },
  },
};

const groupAliases: Record<string, string> = {
  abdominal: 'abs',
  abdominals: 'abs',
  core: 'abs',
  bicep: 'biceps',
  calf: 'calves',
  pec: 'chest',
  pecs: 'chest',
  pectorals: 'chest',
  forearm: 'forearms',
  glute: 'glutes',
  hamstring: 'hamstrings',
  lat: 'lats',
  leg: 'legs',
  'lower body': 'legs',
  quad: 'quadriceps',
  quads: 'quadriceps',
  shoulder: 'shoulders',
  delt: 'shoulders',
  delts: 'shoulders',
  tricep: 'triceps',
};

const subdivisionRules: Record<string, readonly SubdivisionRule[]> = {
  abs: [
    { names: ['rectus abdominis', 'abs'], parts: ['front-abs-rectus'] },
    { names: ['obliques', 'external obliques'], parts: ['front-abs-obliques'] },
  ],
  back: [
    { names: ['lats', 'latissimus dorsi'], parts: ['back-lats'] },
    { names: ['traps', 'trapezius'], parts: ['back-traps'] },
    {
      names: ['lower back', 'erector spinae', 'spinal erectors'],
      parts: ['back-lower-back'],
    },
  ],
  biceps: [
    { names: ['biceps long head', 'long head'], parts: ['front-biceps-long'] },
    {
      names: ['biceps short head', 'short head'],
      parts: ['front-biceps-short'],
    },
    { names: ['brachialis'], parts: ['front-brachialis'] },
  ],
  calves: [
    { names: ['gastrocnemius'], parts: ['back-calves-gastrocnemius'] },
    { names: ['soleus'], parts: ['back-calves-soleus'] },
  ],
  chest: [
    {
      names: ['upper chest', 'clavicular pectoralis major', 'clavicular head'],
      parts: ['front-chest-upper'],
    },
    {
      names: [
        'mid chest',
        'middle chest',
        'sternocostal pectoralis major',
        'sternocostal head',
      ],
      parts: ['front-chest-mid'],
    },
    {
      names: ['lower chest', 'abdominal part of pectoralis major'],
      parts: ['front-chest-lower'],
    },
  ],
  forearms: [
    {
      names: ['flexors', 'forearm flexors'],
      parts: ['front-forearms-flexors'],
    },
    {
      names: ['extensors', 'forearm extensors'],
      parts: ['back-forearms-extensors'],
    },
  ],
  glutes: [
    { names: ['gluteus maximus'], parts: ['back-glutes-maximus'] },
    {
      names: ['gluteus medius', 'gluteus medius/minimus'],
      parts: ['back-glutes-medius'],
    },
  ],
  hamstrings: [
    { names: ['medial hamstrings'], parts: ['back-hamstrings-medial'] },
    { names: ['lateral hamstrings'], parts: ['back-hamstrings-lateral'] },
  ],
  lats: [{ names: ['lats', 'latissimus dorsi'], parts: ['back-lats'] }],
  legs: [
    { names: ['quadriceps', 'quads'], parts: ['front-quadriceps'] },
    { names: ['adductors'], parts: ['front-adductors'] },
    { names: ['hip flexors'], parts: ['front-hip-flexors'] },
    { names: ['shins', 'tibialis anterior'], parts: ['front-shins'] },
    { names: ['hamstrings'], parts: ['back-hamstrings'] },
    {
      names: ['calves'],
      parts: ['back-calves-gastrocnemius', 'back-calves-soleus'],
    },
    { names: ['glutes'], parts: ['back-glutes-maximus'] },
  ],
  'lower back': [
    {
      names: ['lower back', 'erector spinae', 'spinal erectors'],
      parts: ['back-lower-back-erectors'],
    },
  ],
  shoulders: [
    {
      names: ['anterior and medial deltoids', 'front and side deltoids'],
      parts: ['front-shoulders-anterior', 'front-shoulders-medial'],
    },
    {
      names: ['anterior deltoids', 'front deltoids', 'front delt'],
      parts: ['front-shoulders-anterior'],
    },
    {
      names: ['medial deltoids', 'side deltoids', 'side delt'],
      parts: ['front-shoulders-medial'],
    },
    {
      names: ['posterior deltoids', 'rear deltoids', 'rear delt'],
      parts: ['back-shoulders-posterior'],
    },
  ],
  triceps: [
    { names: ['long head', 'triceps long head'], parts: ['back-triceps-long'] },
    {
      names: ['lateral head', 'triceps lateral head'],
      parts: ['back-triceps-lateral'],
    },
    {
      names: ['medial head', 'triceps medial head'],
      parts: ['back-triceps-medial'],
    },
  ],
  'upper back': [
    { names: ['traps', 'trapezius'], parts: ['back-traps'] },
    { names: ['lats', 'latissimus dorsi'], parts: ['back-lats'] },
  ],
};

function goldImageFor(partId: string, view: BodyView) {
  switch (partId) {
    case 'front-chest-mid':
      return require('../../../assets/anatomy/realistic-front-chest-mid-gold.png');
    case 'front-chest-lower':
      return require('../../../assets/anatomy/realistic-front-chest-lower-gold.png');
    case 'front-biceps-long':
      return require('../../../assets/anatomy/realistic-front-biceps-long-gold.png');
    case 'front-biceps-short':
      return require('../../../assets/anatomy/realistic-front-biceps-short-gold.png');
    case 'front-brachialis':
      return require('../../../assets/anatomy/realistic-front-brachialis-gold.png');
    case 'back-lower-back':
    case 'back-lower-back-erectors':
      return require('../../../assets/anatomy/realistic-back-erectors-gold.png');
    default:
      return view === 'front'
        ? require('../../../assets/anatomy/realistic-front-gold.png')
        : require('../../../assets/anatomy/realistic-back-gold.png');
  }
}

const partLabels: Partial<Record<RegionKey, string>> = {
  'front-chest-upper': 'Upper chest',
  'front-chest-mid': 'Mid chest',
  'front-chest-lower': 'Lower chest',
  'front-abs-rectus': 'Abs',
  'front-abs-obliques': 'Obliques',
  'front-biceps-long': 'Biceps long head',
  'front-biceps-short': 'Biceps short head',
  'front-brachialis': 'Brachialis',
  'front-quadriceps': 'Quads',
  'front-adductors': 'Adductors',
  'front-hip-flexors': 'Hip flexors',
  'front-shins': 'Tibialis anterior',
  'front-forearms-flexors': 'Forearm flexors',
  'front-shoulders-anterior': 'Front delt',
  'front-shoulders-medial': 'Side delt',
  'back-shoulders-posterior': 'Rear delt',
  'back-lats': 'Lats',
  'back-traps': 'Traps',
  'back-lower-back': 'Spinal erectors',
  'back-lower-back-erectors': 'Spinal erectors',
  'back-triceps-long': 'Triceps long head',
  'back-triceps-lateral': 'Triceps lateral head',
  'back-triceps-medial': 'Triceps medial head',
  'back-glutes-maximus': 'Glute max',
  'back-glutes-medius': 'Glute medius',
  'back-hamstrings': 'Hamstrings',
  'back-hamstrings-medial': 'Medial hamstrings',
  'back-hamstrings-lateral': 'Lateral hamstrings',
  'back-calves-gastrocnemius': 'Calves',
  'back-calves-soleus': 'Soleus',
  'back-forearms-extensors': 'Forearm extensors',
};

const simpleSubdivisionNames: Record<string, string> = {
  'rectus abdominis': 'Abs',
  'clavicular pectoralis major': 'Upper chest',
  'clavicular head': 'Upper chest',
  'mid chest': 'Mid chest',
  'middle chest': 'Mid chest',
  'abdominal part of pectoralis major': 'Lower chest',
  'biceps long head': 'Biceps long head',
  'biceps short head': 'Biceps short head',
  'spinal erectors': 'Spinal erectors',
  'sternocostal pectoralis major': 'Mid chest',
  'sternocostal head': 'Mid chest',
  'latissimus dorsi': 'Lats',
  trapezius: 'Traps',
  'erector spinae': 'Spinal erectors',
  'lower back': 'Spinal erectors',
  'quadratus lumborum': 'Quadratus lumborum',
  'tibialis anterior': 'Tibialis anterior',
  gastrocnemius: 'Calves',
  'gluteus maximus': 'Glute max',
  'gluteus medius': 'Glute medius',
  'gluteus medius/minimus': 'Glute medius/minimus',
  'anterior and medial deltoids': 'Front & side delts',
  'anterior deltoids': 'Front delts',
  'medial deltoids': 'Side delts',
  'posterior deltoids': 'Rear delts',
  'medial hamstrings': 'Medial hamstrings',
  'lateral hamstrings': 'Lateral hamstrings',
  'external obliques': 'Obliques',
  'forearm flexors': 'Forearm flexors',
  'forearm extensors': 'Forearm extensors',
};

function normalizedName(name: string) {
  return name
    .trim()
    .toLocaleLowerCase()
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function anatomyDisplayName(name: string) {
  return simpleSubdivisionNames[normalizedName(name)] ?? name;
}

export function anatomyRegionFor(name: string) {
  const normalized = normalizedName(name);
  const key = Object.prototype.hasOwnProperty.call(groupAliases, normalized)
    ? groupAliases[normalized]
    : normalized;
  const region = Object.prototype.hasOwnProperty.call(groupRegions, key)
    ? groupRegions[key]
    : null;
  return region ? { key, ...region } : null;
}

function viewPaths(view: BodyView): AnatomyPath[] {
  const regions = bodyPaths.regions as Record<
    string,
    { path: string; bounds: number[] | null }
  >;
  return Object.entries(regions)
    .filter(([id, shape]) => id.startsWith(view + '-') && !!shape.path)
    .map(([id, shape]) => ({
      id,
      name: id,
      path: shape.path,
      bounds: shape.bounds,
    }));
}

function mappedPathIds(
  groupKey: string,
  subdivisions: MuscleSubdivisionRow[],
  view: BodyView,
  paths: AnatomyPath[],
) {
  const mapping = new Map<string, string>();
  const rules = subdivisionRules[groupKey] ?? [];
  const matching = subdivisions
    .map((subdivision) => ({
      subdivision,
      rule: rules.find((item) =>
        item.names.includes(normalizedName(subdivision.name)),
      ),
    }))
    .filter(
      (
        item,
      ): item is { subdivision: MuscleSubdivisionRow; rule: SubdivisionRule } =>
        !!item.rule,
    )
    .sort((a, b) => a.rule.parts.length - b.rule.parts.length);
  for (const { subdivision, rule } of matching) {
    for (const part of paths) {
      if (
        part.id.startsWith(view + '-') &&
        rule.parts.includes(part.id) &&
        !mapping.has(part.id)
      ) {
        mapping.set(part.id, subdivision.id);
      }
    }
  }
  return mapping;
}

function AnatomyTransition({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(0.55));
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opacity]);
  return (
    <Animated.View style={{ width: '100%', opacity }}>{children}</Animated.View>
  );
}

export function AnatomyFigure({
  groupName,
  subdivisions,
  selectedSubdivisionId,
  onSelectSubdivision,
  onHoverSubdivision,
}: {
  groupName: string;
  subdivisions: MuscleSubdivisionRow[];
  selectedSubdivisionId: string | null;
  onSelectSubdivision: (id: string | null) => void;
  onHoverSubdivision?: (id: string | null) => void;
}) {
  return (
    <AnatomyContent
      key={groupName}
      groupName={groupName}
      subdivisions={subdivisions}
      selectedSubdivisionId={selectedSubdivisionId}
      onSelectSubdivision={onSelectSubdivision}
      onHoverSubdivision={onHoverSubdivision}
    />
  );
}

function AnatomyContent({
  groupName,
  subdivisions,
  selectedSubdivisionId,
  onSelectSubdivision,
  onHoverSubdivision,
}: {
  groupName: string;
  subdivisions: MuscleSubdivisionRow[];
  selectedSubdivisionId: string | null;
  onSelectSubdivision: (id: string | null) => void;
  onHoverSubdivision?: (id: string | null) => void;
}) {
  const desktop = useDesktopLayout();
  const region = anatomyRegionFor(groupName);
  const [viewChoice, setViewChoice] = useState<BodyView | null>(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const selectedView = (['front', 'back'] as const).find((candidate) => {
    if (!region?.[candidate] || !selectedSubdivisionId) return false;
    return [
      ...mappedPathIds(
        region.key,
        subdivisions,
        candidate,
        viewPaths(candidate),
      ).values(),
    ].includes(selectedSubdivisionId);
  });
  const view: BodyView =
    selectedView ??
    (viewChoice && region?.[viewChoice]
      ? viewChoice
      : (region?.preferred ?? (region?.front ? 'front' : 'back')));
  const paths = viewPaths(view);
  const pathIds = region
    ? mappedPathIds(region.key, subdivisions, view, paths)
    : new Map<string, string>();

  if (!region) return null;
  const groupParts = region[view]?.parts ?? [];
  const visiblePaths = paths.filter((part) => groupParts.includes(part.id));
  const viewBox = region[view]?.focus ?? bodyPaths.viewBoxes[view];
  const activePart =
    visiblePaths.find((part) => part.id === hoveredPartId) ??
    visiblePaths.find(
      (part) =>
        pathIds.get(part.id) === selectedSubdivisionId && selectedSubdivisionId,
    ) ??
    null;
  const activeSubdivisionId = activePart ? pathIds.get(activePart.id) : null;
  const activeLabel = activePart
    ? (partLabels[activePart.id as RegionKey] ??
      anatomyDisplayName(
        subdivisions.find((item) => item.id === activeSubdivisionId)?.name ??
          groupName,
      ))
    : null;

  return (
    <View style={styles.card}>
      <ElectricFrame variant="feature" />
      <View
        style={[styles.anatomyHeader, desktop && styles.anatomyHeaderDesktop]}
      >
        {activeLabel ? (
          <>
            <View
              style={[
                styles.anatomyHeaderMark,
                desktop && styles.anatomyHeaderMarkDesktop,
              ]}
            />
            <Text
              style={[
                styles.anatomyHeaderText,
                desktop && styles.anatomyHeaderTextDesktop,
              ]}
              numberOfLines={1}
            >
              {activeLabel}
            </Text>
          </>
        ) : null}
      </View>
      {region.front && region.back ? (
        <View style={styles.controls}>
          <View style={styles.viewPicker}>
            {(['front', 'back'] as const).map((option) => (
              <Pressable
                key={option}
                onPress={() => {
                  setViewChoice(option);
                  setHoveredPartId(null);
                  onHoverSubdivision?.(null);
                  if (selectedSubdivisionId) onSelectSubdivision(null);
                }}
                style={[
                  styles.control,
                  view === option && styles.controlActive,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: view === option }}
                accessibilityLabel={'Show ' + option + ' anatomy'}
              >
                <Text
                  style={[
                    styles.controlText,
                    view === option && styles.controlTextActive,
                  ]}
                >
                  {option === 'front' ? 'Front' : 'Back'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      <AnatomyTransition
        key={view + '-' + viewBox + '-' + (selectedSubdivisionId ?? 'all')}
      >
        <Svg
          viewBox={viewBox}
          width="100%"
          height={desktop ? 440 : 320}
          accessibilityLabel={groupName + ' anatomy, ' + view + ' view'}
        >
          <Defs>
            {visiblePaths.map((part) => (
              <ClipPath key={'clip-' + part.id} id={'anatomy-' + part.id}>
                <Path d={part.path} clipRule="evenodd" />
              </ClipPath>
            ))}
          </Defs>
          <SvgImage
            href={
              view === 'front'
                ? require('../../../assets/anatomy/realistic-front.png')
                : require('../../../assets/anatomy/realistic-back.png')
            }
            x="0"
            y="0"
            width="800"
            height="1200"
          />
          {visiblePaths.map((part) => {
            const subdivisionId = pathIds.get(part.id);
            const selected =
              subdivisionId === selectedSubdivisionId && !!subdivisionId;
            const hovered = part.id === hoveredPartId;
            return (
              <SvgImage
                key={'light-' + part.id}
                href={goldImageFor(part.id, view)}
                x="0"
                y="0"
                width="800"
                height="1200"
                clipPath={'url(#anatomy-' + part.id + ')'}
                opacity={
                  selected
                    ? 0.62
                    : hovered
                      ? 0.68
                      : selectedSubdivisionId
                        ? 0.08
                        : 0.28
                }
                pointerEvents="none"
              />
            );
          })}
          {visiblePaths.map((part) => {
            const subdivisionId = pathIds.get(part.id);
            const selected =
              subdivisionId !== undefined &&
              subdivisionId === selectedSubdivisionId;
            const hovered = part.id === hoveredPartId;
            const hoverProps =
              Platform.OS === 'web'
                ? {
                    onMouseEnter: () => {
                      setHoveredPartId(part.id);
                      onHoverSubdivision?.(subdivisionId ?? null);
                    },
                    onMouseLeave: () => {
                      setHoveredPartId(null);
                      onHoverSubdivision?.(null);
                    },
                  }
                : {};
            return (
              <Path
                key={part.id}
                d={part.path}
                fill="transparent"
                fillRule="evenodd"
                stroke={colors.accent}
                strokeWidth={selected || hovered ? 1.8 : 0.65}
                strokeOpacity={selected || hovered ? 0.84 : 0.24}
                onPress={
                  subdivisionId
                    ? () =>
                        onSelectSubdivision(
                          selectedSubdivisionId === subdivisionId
                            ? null
                            : subdivisionId,
                        )
                    : undefined
                }
                {...hoverProps}
              />
            );
          })}
          {visiblePaths.map((part) => {
            const selected =
              !!selectedSubdivisionId &&
              pathIds.get(part.id) === selectedSubdivisionId;
            const hovered = part.id === hoveredPartId;
            if (!selected && !hovered) return null;
            return (
              <Path
                key={'glow-' + part.id}
                d={part.path}
                fill="none"
                stroke={colors.accent}
                strokeOpacity={selected ? 0.24 : 0.2}
                strokeWidth={5}
                pointerEvents="none"
              />
            );
          })}
          {visiblePaths.map((part) => {
            const subdivisionId = pathIds.get(part.id);
            if (!subdivisionId) return null;
            const hoverProps =
              Platform.OS === 'web'
                ? {
                    onMouseEnter: () => {
                      setHoveredPartId(part.id);
                      onHoverSubdivision?.(subdivisionId ?? null);
                    },
                    onMouseLeave: () => {
                      setHoveredPartId(null);
                      onHoverSubdivision?.(null);
                    },
                  }
                : {};
            return (
              <Path
                key={'hit-' + part.id}
                d={part.path}
                fill="transparent"
                fillRule="evenodd"
                stroke="transparent"
                strokeWidth={18}
                onPress={() =>
                  onSelectSubdivision(
                    selectedSubdivisionId === subdivisionId
                      ? null
                      : subdivisionId,
                  )
                }
                {...hoverProps}
              />
            );
          })}
        </Svg>
      </AnatomyTransition>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minWidth: 0,
    alignItems: 'center',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  anatomyHeader: {
    width: '100%',
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  anatomyHeaderDesktop: {
    minHeight: sizing.touchTarget + spacing.lg,
    gap: spacing.lg,
  },
  anatomyHeaderMark: {
    width: 6,
    height: 24,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  anatomyHeaderMarkDesktop: {
    width: 8,
    height: 36,
    borderRadius: 4,
  },
  anatomyHeaderText: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 20,
  },
  anatomyHeaderTextDesktop: {
    fontSize: typography.size.title,
  },
  controls: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  viewPicker: { flexDirection: 'row', gap: spacing.sm },
  control: {
    minHeight: sizing.touchTarget,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderColor: colors.border,
    borderWidth: 1,
  },
  controlActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  controlText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
  },
  controlTextActive: { color: colors.textOnAccent },
  zoomControl: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  zoomText: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
  },
});
