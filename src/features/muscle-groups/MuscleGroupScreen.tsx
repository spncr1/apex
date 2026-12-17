import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  ChevronRight,
  Dumbbell,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ElectricAtmosphere } from '../../components/ElectricAtmosphere';
import { ElectricFrame } from '../../components/ElectricFrame';
import { ElectricAccentMark } from '../../components/ElectricAccentMark';
import {
  ChamferedFill,
  chamferedForeground,
} from '../../components/ChamferedFill';
import { ChamferedSurface } from '../../components/ChamferedSurface';
import { ChamferedTextInput } from '../../components/ChamferedTextInput';

import { AccountButton } from '../../components/AccountButton';
import { CutoutArtwork } from '../artwork/ArtworkLayers';
import { usePageArtwork } from '../artwork/useArtwork';
import { useIronManArtworkSize } from '../artwork/useIronManArtworkSize';
import {
  deleteCachedRead,
  getCachedRead,
  saveCachedRead,
} from '../sessions/sessionStore';
import { supabase } from '../../services/supabase';
import { colors, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import type {
  ExerciseRow,
  ExerciseMuscleTargetRow,
  MuscleGroupRow,
  MuscleSubdivisionRow,
} from '../../types/database';
import { useAuth } from '../auth/AuthProvider';
import { AnatomyFigure, anatomyDisplayName } from '../exercises/AnatomyFigure';
import {
  anatomyGroupName,
  anatomyRegionName,
  anatomyTargetsFor,
  anatomyVisibleSubdivisions,
} from '../exercises/anatomyCatalogMapping';

type AdditionalTarget = {
  muscle_group_id: string;
  muscle_subdivision_id: string | null;
};

function sameTarget(a: AdditionalTarget, b: AdditionalTarget) {
  return (
    a.muscle_group_id === b.muscle_group_id &&
    a.muscle_subdivision_id === b.muscle_subdivision_id
  );
}

type GroupData = {
  group: MuscleGroupRow;
  subdivisions: MuscleSubdivisionRow[];
  exercises: ExerciseRow[];
  targets?: ExerciseMuscleTargetRow[];
  previewTargets?: Record<string, string[]>;
  notes: string;
};

export function MuscleGroupScreen({
  groupId,
}: {
  groupId: string | undefined;
}) {
  const router = useRouter();
  const desktop = useDesktopLayout();
  const ironManSize = useIronManArtworkSize();
  const { muscleGroupHeader: headerArtwork } = usePageArtwork('muscleGroup');
  const { accountId, status } = useAuth();
  const [data, setData] = useState<GroupData | null>(null);
  const [groupOptions, setGroupOptions] = useState<MuscleGroupRow[]>([]);
  const [allSubdivisions, setAllSubdivisions] = useState<
    MuscleSubdivisionRow[]
  >([]);
  const [additionalTargets, setAdditionalTargets] = useState<
    AdditionalTarget[]
  >([]);
  const [secondaryGroupId, setSecondaryGroupId] = useState<string | null>(null);
  const [targetsReady, setTargetsReady] = useState(true);
  const [targetsAvailable, setTargetsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubdivision, setSelectedSubdivision] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [addingExercise, setAddingExercise] = useState(false);
  const [editingExercise, setEditingExercise] = useState<ExerciseRow | null>(
    null,
  );
  const [addingLabel, setAddingLabel] = useState(false);
  const [labelName, setLabelName] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseGroupId, setExerciseGroupId] = useState<string | null>(null);
  const [editSubdivisions, setEditSubdivisions] = useState<
    MuscleSubdivisionRow[]
  >([]);
  const [classificationReady, setClassificationReady] = useState(true);
  const subdivisionRequest = useRef(0);
  const targetsRequest = useRef(0);
  const [exerciseSubdivision, setExerciseSubdivision] = useState<string | null>(
    null,
  );
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!accountId || !groupId) return;
      let active = true;
      setLoading(true);
      const load = async () => {
        const cached = await getCachedRead<GroupData>(
          accountId,
          `group:${groupId}`,
        ).catch(() => null);
        if (active && cached) {
          setData(cached);
          setNotesDraft(cached.notes);
        }
        if (status === 'offline' || !supabase) return;
        const [
          groupResult,
          groupsResult,
          subdivisionsResult,
          exercisesResult,
          noteResult,
          allSubdivisionsResult,
          targetsResult,
          allOwnerExercisesResult,
        ] = await Promise.all([
          supabase
            .from('muscle_groups')
            .select('*')
            .eq('id', groupId)
            .maybeSingle(),
          supabase.from('muscle_groups').select('*').order('name'),
          supabase
            .from('muscle_subdivisions')
            .select('*')
            .eq('muscle_group_id', groupId)
            .order('name'),
          supabase
            .from('exercises')
            .select('*')
            .eq('muscle_group_id', groupId)
            .order('name'),
          supabase
            .from('muscle_group_notes')
            .select('notes')
            .eq('user_id', accountId)
            .eq('muscle_group_id', groupId)
            .maybeSingle(),
          supabase.from('muscle_subdivisions').select('*').order('name'),
          supabase
            .from('exercise_muscle_targets')
            .select('*')
            .eq('muscle_group_id', groupId),
          supabase.from('exercises').select('*').eq('owner_id', accountId),
        ]);
        const queryError =
          groupResult.error ??
          groupsResult.error ??
          subdivisionsResult.error ??
          exercisesResult.error ??
          noteResult.error ??
          allSubdivisionsResult.error ??
          (targetsResult.error?.code === '42P01' ||
          targetsResult.error?.code === 'PGRST205'
            ? null
            : targetsResult.error);
        if (queryError) throw queryError;
        if (!groupResult.data) throw new Error('Muscle group not found.');
        if (active) setTargetsAvailable(!targetsResult.error);
        const targets = (targetsResult.data ?? []) as ExerciseMuscleTargetRow[];
        const extraIds = [
          ...new Set(targets.map((target) => target.exercise_id)),
        ].filter(
          (id) =>
            !(exercisesResult.data ?? []).some(
              (exercise) => exercise.id === id,
            ),
        );
        let extraExercises: ExerciseRow[] = [];
        if (extraIds.length) {
          const extraResult = await supabase
            .from('exercises')
            .select('*')
            .in('id', extraIds);
          if (extraResult.error) throw extraResult.error;
          extraExercises = (extraResult.data ?? []) as ExerciseRow[];
        }
        const group = groupResult.data as MuscleGroupRow;
        const groupName = anatomyGroupName(group.name);
        const ownerExercises = (allOwnerExercisesResult.data ??
          []) as ExerciseRow[];
        const nameCounts = new Map<string, number>();
        for (const exercise of ownerExercises) {
          const name = exercise.name.trim().toLowerCase();
          nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
        }
        const previewTargets: Record<string, string[]> = {};
        const savedSubdivisions = (subdivisionsResult.data ??
          []) as MuscleSubdivisionRow[];
        const missingAnatomyLabels =
          anatomyVisibleSubdivisions(group, savedSubdivisions).length >
          savedSubdivisions.length;
        if (
          groupName &&
          (!targets.length || missingAnatomyLabels) &&
          !allOwnerExercisesResult.error
        ) {
          for (const exercise of ownerExercises) {
            if (nameCounts.get(exercise.name.trim().toLowerCase()) !== 1)
              continue;
            const regions = anatomyTargetsFor(exercise.name)
              .filter(([targetGroup]) => targetGroup === groupName)
              .map(([, region]) => region);
            if (regions.length) previewTargets[exercise.id] = regions;
          }
        }
        const primaryExercises = (exercisesResult.data ?? []) as ExerciseRow[];
        const seenIds = new Set(
          [...primaryExercises, ...extraExercises].map(
            (exercise) => exercise.id,
          ),
        );
        const previewExercises = ownerExercises.filter(
          (exercise) =>
            previewTargets[exercise.id] && !seenIds.has(exercise.id),
        );
        const next: GroupData = {
          group,
          subdivisions: savedSubdivisions,
          exercises: [
            ...primaryExercises,
            ...extraExercises,
            ...previewExercises,
          ].sort((a, b) => a.name.localeCompare(b.name)),
          targets,
          previewTargets,
          notes: noteResult.data?.notes ?? '',
        };
        if (active) {
          setData(next);
          setGroupOptions((groupsResult.data ?? []) as MuscleGroupRow[]);
          setAllSubdivisions(
            (allSubdivisionsResult.data ?? []) as MuscleSubdivisionRow[],
          );
          setNotesDraft(next.notes);
        }
        await saveCachedRead(accountId, `group:${groupId}`, next).catch(() => {
          if (active) setError('Offline copy could not be saved.');
        });
      };
      void load()
        .catch((issue: unknown) => {
          if (active)
            setError(
              issue instanceof Error
                ? issue.message
                : 'Could not load muscle group.',
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [accountId, groupId, status]),
  );

  async function saveNotes() {
    if (!accountId || !data || !supabase || saving) return;
    setSaving(true);
    setError(null);
    try {
      const { error: saveError } = await supabase
        .from('muscle_group_notes')
        .upsert(
          {
            user_id: accountId,
            muscle_group_id: data.group.id,
            notes: notesDraft.trim(),
          },
          { onConflict: 'user_id,muscle_group_id' },
        );
      if (saveError) throw saveError;
      const next = { ...data, notes: notesDraft.trim() };
      setData(next);
      await saveCachedRead(accountId, `group:${data.group.id}`, next).catch(
        () =>
          setError('Notes saved online, but the offline copy was not updated.'),
      );
      setEditingNotes(false);
    } catch (issue) {
      setError(
        issue instanceof Error ? issue.message : 'Could not save notes.',
      );
    } finally {
      setSaving(false);
    }
  }

  function closeExerciseModal() {
    subdivisionRequest.current += 1;
    targetsRequest.current += 1;
    setAddingExercise(false);
    setEditingExercise(null);
    setExerciseName('');
    setExerciseGroupId(null);
    setExerciseSubdivision(null);
    setEditSubdivisions([]);
    setClassificationReady(true);
    setAdditionalTargets([]);
    setSecondaryGroupId(null);
    setTargetsReady(true);
    setError(null);
  }

  function openExerciseEditor(exercise: ExerciseRow) {
    subdivisionRequest.current += 1;
    const targetRequestId = ++targetsRequest.current;
    setEditingExercise(exercise);
    setExerciseName(exercise.name);
    setExerciseGroupId(exercise.muscle_group_id);
    setExerciseSubdivision(exercise.muscle_subdivision_id);
    setEditSubdivisions(
      exercise.muscle_group_id === data?.group.id
        ? data.subdivisions
        : allSubdivisions.filter(
            (item) => item.muscle_group_id === exercise.muscle_group_id,
          ),
    );
    setClassificationReady(true);
    setAdditionalTargets([]);
    setSecondaryGroupId(null);
    setTargetsReady(false);
    setError(null);
    if (!supabase) {
      setTargetsReady(true);
      return;
    }
    void supabase
      .from('exercise_muscle_targets')
      .select('*')
      .eq('exercise_id', exercise.id)
      .then((result) => {
        if (targetsRequest.current !== targetRequestId) return;
        if (result.error) {
          if (
            result.error.code === '42P01' ||
            result.error.code === 'PGRST205'
          ) {
            setTargetsAvailable(false);
          } else {
            setError('Could not load additional muscle targets.');
          }
        } else {
          setTargetsAvailable(true);
          setAdditionalTargets(
            (result.data ?? []).map((item) => ({
              muscle_group_id: item.muscle_group_id,
              muscle_subdivision_id: item.muscle_subdivision_id,
            })),
          );
        }
        setTargetsReady(true);
      });
  }

  async function chooseExerciseGroup(nextGroupId: string) {
    if (
      !accountId ||
      !data ||
      !supabase ||
      (nextGroupId === exerciseGroupId && classificationReady)
    )
      return;
    const requestId = ++subdivisionRequest.current;
    setExerciseGroupId(nextGroupId);
    setExerciseSubdivision(null);
    setError(null);
    if (nextGroupId === data.group.id) {
      setEditSubdivisions(data.subdivisions);
      setClassificationReady(true);
      return;
    }
    setEditSubdivisions([]);
    setClassificationReady(false);
    const result = await supabase
      .from('muscle_subdivisions')
      .select('*')
      .eq('muscle_group_id', nextGroupId)
      .order('name');
    if (subdivisionRequest.current !== requestId) return;
    if (result.error) {
      setError(
        'Could not load labels for that muscle group. Select it again to retry.',
      );
      return;
    }
    setEditSubdivisions((result.data ?? []) as MuscleSubdivisionRow[]);
    setClassificationReady(true);
  }

  function toggleAdditionalTarget(target: AdditionalTarget) {
    setAdditionalTargets((current) =>
      current.some((item) => sameTarget(item, target))
        ? current.filter((item) => !sameTarget(item, target))
        : [...current, target],
    );
  }

  async function syncAdditionalTargets(exercise: ExerciseRow) {
    if (!supabase || !accountId || !targetsAvailable) {
      if (additionalTargets.length)
        throw new Error(
          'Additional muscle targets require the local database migration.',
        );
      return [] as ExerciseMuscleTargetRow[];
    }
    const currentResult = await supabase
      .from('exercise_muscle_targets')
      .select('*')
      .eq('exercise_id', exercise.id);
    if (currentResult.error) throw currentResult.error;
    const current = (currentResult.data ?? []) as ExerciseMuscleTargetRow[];
    const desired = additionalTargets.filter(
      (target) =>
        target.muscle_group_id !== exercise.muscle_group_id ||
        target.muscle_subdivision_id !== exercise.muscle_subdivision_id,
    );
    const missing = desired.filter(
      (target) => !current.some((item) => sameTarget(item, target)),
    );
    if (missing.length) {
      const added = await supabase.from('exercise_muscle_targets').insert(
        missing.map((target) => ({
          ...target,
          exercise_id: exercise.id,
          owner_id: accountId,
        })),
      );
      if (added.error) throw added.error;
    }
    const obsolete = current.filter(
      (item) => !desired.some((target) => sameTarget(item, target)),
    );
    if (obsolete.length) {
      const removed = await supabase
        .from('exercise_muscle_targets')
        .delete()
        .in(
          'id',
          obsolete.map((item) => item.id),
        );
      if (removed.error) throw removed.error;
    }
    const refreshed = await supabase
      .from('exercise_muscle_targets')
      .select('*')
      .eq('muscle_group_id', data?.group.id ?? '');
    if (refreshed.error) throw refreshed.error;
    return (refreshed.data ?? []) as ExerciseMuscleTargetRow[];
  }

  async function saveExercise() {
    if (
      !accountId ||
      !data ||
      !supabase ||
      !exerciseName.trim() ||
      saving ||
      (editingExercise && (!exerciseGroupId || !classificationReady)) ||
      !targetsReady
    )
      return;
    setSaving(true);
    setError(null);
    try {
      const result = editingExercise
        ? await supabase
            .from('exercises')
            .update({
              name: exerciseName.trim(),
              muscle_group_id: exerciseGroupId,
              muscle_subdivision_id: exerciseSubdivision,
            })
            .eq('id', editingExercise.id)
            .eq('owner_id', accountId)
            .select('*')
            .single()
        : await supabase
            .from('exercises')
            .insert({
              owner_id: accountId,
              muscle_group_id: data.group.id,
              muscle_subdivision_id: exerciseSubdivision,
              name: exerciseName.trim(),
            })
            .select('*')
            .single();
      const { data: saved, error: saveError } = result;
      if (saveError) throw saveError;
      const exercise = saved as ExerciseRow;
      const refreshedTargets = await syncAdditionalTargets(exercise);
      const next = {
        ...data,
        targets: targetsAvailable ? refreshedTargets : data.targets,
        exercises: [
          ...data.exercises.filter((item) => item.id !== exercise.id),
          ...(exercise.muscle_group_id === data.group.id ||
          refreshedTargets.some((item) => item.exercise_id === exercise.id)
            ? [exercise]
            : []),
        ].sort((a, b) => a.name.localeCompare(b.name)),
      };
      setData(next);
      await (async () => {
        await saveCachedRead(accountId, 'group:' + data.group.id, next);
        if (editingExercise && exercise.muscle_group_id !== data.group.id) {
          const destinationCache = await getCachedRead<GroupData>(
            accountId,
            'group:' + exercise.muscle_group_id,
          );
          if (destinationCache)
            await saveCachedRead(
              accountId,
              'group:' + exercise.muscle_group_id,
              {
                ...destinationCache,
                exercises: [
                  ...destinationCache.exercises.filter(
                    (item) => item.id !== exercise.id,
                  ),
                  exercise,
                ].sort((a, b) => a.name.localeCompare(b.name)),
              },
            );
        }
        const directoryCache = await getCachedRead<{
          groups: MuscleGroupRow[];
          exercises: ExerciseRow[];
        }>(accountId, 'catalog');
        if (directoryCache)
          await saveCachedRead(accountId, 'catalog', {
            ...directoryCache,
            exercises: [
              ...directoryCache.exercises.filter(
                (item) => item.id !== exercise.id,
              ),
              exercise,
            ].sort((a, b) => a.name.localeCompare(b.name)),
          });
        if (editingExercise) {
          const detailCache = await getCachedRead<{ exercise: ExerciseRow }>(
            accountId,
            'exercise-detail:' + exercise.id,
          );
          if (detailCache)
            await saveCachedRead(accountId, 'exercise-detail:' + exercise.id, {
              ...detailCache,
              exercise,
              group:
                groupOptions.find(
                  (item) => item.id === exercise.muscle_group_id,
                ) ?? data.group,
            });
        }
      })().catch(() => {
        setError(
          'Exercise saved online, but its offline copy was not updated.',
        );
      });
      setAddingExercise(false);
      setEditingExercise(null);
      setExerciseName('');
      setExerciseGroupId(null);
      setExerciseSubdivision(null);
      setEditSubdivisions([]);
      setAdditionalTargets([]);
      setSecondaryGroupId(null);
    } catch (issue) {
      setError(
        typeof issue === 'object' &&
          issue !== null &&
          'code' in issue &&
          issue.code === '23505'
          ? 'An exercise with that name already exists in the selected muscle group.'
          : issue instanceof Error
            ? issue.message
            : 'Could not save exercise.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteExercise(exercise: ExerciseRow) {
    if (
      !accountId ||
      !data ||
      !supabase ||
      saving ||
      status === 'offline' ||
      exercise.owner_id !== accountId
    )
      return;
    const message =
      'This removes the exercise from your library. Exercises used in workouts or with notes cannot be deleted.';
    const confirmed =
      Platform.OS === 'web'
        ? window.confirm('Delete ' + exercise.name + '?\n\n' + message)
        : await new Promise<boolean>((resolve) =>
            Alert.alert('Delete ' + exercise.name + '?', message, [
              {
                text: 'Cancel',
                style: 'cancel',
                onPress: () => resolve(false),
              },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => resolve(true),
              },
            ]),
          );
    if (!confirmed) return;
    setSaving(true);
    setError(null);
    try {
      const { data: removed, error: deleteError } = await supabase
        .from('exercises')
        .delete()
        .eq('id', exercise.id)
        .eq('owner_id', accountId)
        .select('id')
        .maybeSingle();
      if (deleteError) throw deleteError;
      if (!removed) throw new Error('Exercise could not be deleted.');
      const next = {
        ...data,
        exercises: data.exercises.filter((item) => item.id !== exercise.id),
      };
      setData(next);
      await (async () => {
        await saveCachedRead(accountId, 'group:' + data.group.id, next);
        const directoryCache = await getCachedRead<{
          groups: MuscleGroupRow[];
          exercises: ExerciseRow[];
        }>(accountId, 'catalog');
        if (directoryCache)
          await saveCachedRead(accountId, 'catalog', {
            ...directoryCache,
            exercises: directoryCache.exercises.filter(
              (item) => item.id !== exercise.id,
            ),
          });
        await deleteCachedRead(accountId, 'exercise-detail:' + exercise.id);
      })().catch(() => {
        setError(
          'Exercise deleted online, but its offline copy was not updated.',
        );
      });
    } catch (issue) {
      setError(
        typeof issue === 'object' &&
          issue !== null &&
          'code' in issue &&
          issue.code === '23503'
          ? 'This exercise has workout records or notes, so it cannot be deleted. Those records stay intact.'
          : issue instanceof Error
            ? issue.message
            : 'Could not delete exercise.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveLabel() {
    if (
      !accountId ||
      !data ||
      !supabase ||
      !labelName.trim() ||
      saving ||
      data.group.owner_id !== accountId
    )
      return;
    setSaving(true);
    setError(null);
    try {
      const { data: created, error: saveError } = await supabase
        .from('muscle_subdivisions')
        .insert({
          owner_id: accountId,
          muscle_group_id: data.group.id,
          name: labelName.trim(),
        })
        .select('*')
        .single();
      if (saveError) throw saveError;
      const next = {
        ...data,
        subdivisions: [
          ...data.subdivisions,
          created as MuscleSubdivisionRow,
        ].sort((a, b) => a.name.localeCompare(b.name)),
      };
      setData(next);
      await saveCachedRead(accountId, `group:${data.group.id}`, next).catch(
        () =>
          setError('Label saved online, but the offline copy was not updated.'),
      );
      setAddingLabel(false);
      setLabelName('');
    } catch (issue) {
      setError(
        issue instanceof Error ? issue.message : 'Could not save label.',
      );
    } finally {
      setSaving(false);
    }
  }

  const exerciseSubdivisions = editingExercise
    ? editSubdivisions
    : (data?.subdivisions ?? []);
  const query = search.trim().toLocaleLowerCase();
  const visibleSubdivisions = data
    ? anatomyVisibleSubdivisions(data.group, data.subdivisions)
    : [];
  const activeSubdivision = selectedSubdivision;
  const activeRegion =
    activeSubdivision && data
      ? anatomyRegionName(
          data.group.name,
          visibleSubdivisions.find((item) => item.id === activeSubdivision)
            ?.name ?? '',
        )
      : null;
  const exercises =
    data?.exercises.filter(
      (exercise) =>
        (!activeSubdivision ||
          exercise.muscle_subdivision_id === activeSubdivision ||
          (activeRegion &&
            data.previewTargets?.[exercise.id]?.includes(activeRegion)) ||
          (data.targets ?? []).some(
            (target) =>
              target.exercise_id === exercise.id &&
              target.muscle_subdivision_id === activeSubdivision,
          )) &&
        (!query || exercise.name.toLocaleLowerCase().includes(query)),
    ) ?? [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          desktop && styles.desktopContent,
        ]}
      >
        <View pointerEvents="none" style={styles.headerLightningOffset}>
          <ElectricAtmosphere />
        </View>
        <AccountButton style={styles.accountButton} />
        <Pressable
          style={styles.back}
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace('/(tabs)/exercises')
          }
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChamferedSurface />
          <ArrowLeft color={colors.textPrimary} />
        </Pressable>
        <View
          style={[
            styles.heroHeading,
            headerArtwork.hero === 'iron-man' && {
              minHeight: ironManSize.height,
            },
          ]}
        >
          <CutoutArtwork
            artwork={headerArtwork}
            style={[
              styles.headerArtwork,
              desktop && styles.desktopHeaderArtwork,
              headerArtwork.hero === 'iron-man' && {
                right: desktop
                  ? -spacing.lg
                  : -(spacing.xxl + spacing.xl + spacing.lg),
                top: desktop ? -spacing.lg : -spacing.sm,
              },
            ]}
          />
          <View style={styles.eyebrowRow}>
            <ElectricAccentMark />
            <Text style={styles.eyebrow}>MUSCLE GROUP</Text>
          </View>
          <Text style={styles.title}>{data?.group.name ?? 'Muscle Group'}</Text>
        </View>
        {status === 'offline' ? (
          <Text style={styles.notice}>Showing saved data.</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading && !data ? <ThunderbellLoader /> : null}
        {data ? (
          <>
            <AnatomyFigure
              groupName={data.group.name}
              subdivisions={visibleSubdivisions}
              selectedSubdivisionId={selectedSubdivision}
              onSelectSubdivision={setSelectedSubdivision}
            />
            <View style={styles.notesCard}>
              <ElectricFrame variant="feature" />
              <Text style={styles.sectionTitle}>Muscle Group Notes</Text>
              {editingNotes ? (
                <>
                  <ChamferedTextInput
                    multiline
                    value={notesDraft}
                    onChangeText={setNotesDraft}
                    style={styles.notesInput}
                    frameStyle={styles.notesInputFrame}
                    fill={colors.background}
                    placeholder="Add notes for this muscle group"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="Muscle group notes"
                  />
                  <Pressable
                    style={styles.saveNotes}
                    onPress={() => void saveNotes()}
                    disabled={saving || status === 'offline'}
                    accessibilityRole="button"
                  >
                    {saving ? (
                      <ThunderbellLoader compact label="Saving notes" />
                    ) : (
                      <Save size={18} color={colors.accent} />
                    )}
                    <Text style={styles.actionText}>Save Notes</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  style={styles.notesView}
                  onPress={() => setEditingNotes(true)}
                  disabled={status === 'offline'}
                  accessibilityRole="button"
                  accessibilityLabel="Edit muscle group notes"
                >
                  <Text style={styles.notesText}>
                    {data.notes || 'Add notes for this muscle group'}
                  </Text>
                </Pressable>
              )}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              <Pressable
                style={[
                  styles.filter,
                  !selectedSubdivision && styles.filterActive,
                ]}
                onPress={() => {
                  setSelectedSubdivision(null);
                }}
                accessibilityRole="button"
              >
                <ChamferedFill
                  tone={!selectedSubdivision ? 'accent' : 'surface'}
                />
                <Text
                  style={[
                    styles.filterText,
                    !selectedSubdivision && styles.filterTextActive,
                  ]}
                >
                  All
                </Text>
              </Pressable>
              {data.subdivisions.map((item) => (
                <Pressable
                  key={item.id}
                  style={[
                    styles.filter,
                    selectedSubdivision === item.id && styles.filterActive,
                  ]}
                  onPress={() => {
                    setSelectedSubdivision(item.id);
                  }}
                  accessibilityRole="button"
                >
                  <ChamferedFill
                    tone={
                      selectedSubdivision === item.id ? 'accent' : 'surface'
                    }
                  />
                  <Text
                    style={[
                      styles.filterText,
                      selectedSubdivision === item.id &&
                        styles.filterTextActive,
                    ]}
                  >
                    {anatomyDisplayName(item.name)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {data.group.owner_id === accountId && status !== 'offline' ? (
              <Pressable
                style={styles.addLabel}
                onPress={() => setAddingLabel(true)}
                accessibilityRole="button"
                accessibilityLabel="Add group label"
              >
                <Plus size={17} color={colors.accent} />
                <Text style={styles.actionText}>Add Label</Text>
              </Pressable>
            ) : null}
            <View style={styles.exerciseHeading}>
              <Text style={styles.sectionTitle}>
                {activeSubdivision
                  ? anatomyDisplayName(
                      visibleSubdivisions.find(
                        (item) => item.id === activeSubdivision,
                      )?.name ?? data.group.name,
                    )
                  : data.group.name}{' '}
                Exercises ({exercises.length})
              </Text>
              <Pressable
                onPress={() => setAddingExercise(true)}
                disabled={status === 'offline'}
                style={styles.addButton}
                accessibilityRole="button"
                accessibilityLabel="Add exercise"
              >
                <ChamferedFill tone="accent" />
                <Plus
                  size={17}
                  color={colors.textOnAccent}
                  style={chamferedForeground}
                />
                <Text style={styles.addButtonText}>Add</Text>
              </Pressable>
            </View>
            <ChamferedTextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search exercises"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              frameStyle={styles.searchInputFrame}
              accessibilityLabel="Search exercises"
            />
            {exercises.length ? (
              exercises.map((exercise) => (
                <View key={exercise.id} style={styles.exerciseRow}>
                  <ElectricFrame />
                  <Pressable
                    style={styles.exerciseOpen}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/exercises/detail/[id]',
                        params: { id: exercise.id },
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={'Open ' + exercise.name}
                  >
                    <Dumbbell size={21} color={colors.accent} />
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <ChevronRight size={20} color={colors.textPrimary} />
                  </Pressable>
                  {exercise.owner_id === accountId ? (
                    <>
                      <Pressable
                        style={styles.exerciseAction}
                        onPress={() => openExerciseEditor(exercise)}
                        disabled={saving || loading || status === 'offline'}
                        accessibilityRole="button"
                        accessibilityLabel={'Edit ' + exercise.name}
                      >
                        <Pencil size={18} color={colors.accent} />
                      </Pressable>
                      <Pressable
                        style={styles.exerciseAction}
                        onPress={() => void deleteExercise(exercise)}
                        disabled={saving || status === 'offline'}
                        accessibilityRole="button"
                        accessibilityLabel={'Delete ' + exercise.name}
                      >
                        <Trash2 size={18} color={colors.danger} />
                      </Pressable>
                    </>
                  ) : null}
                </View>
              ))
            ) : (
              <View style={styles.empty}>
                <ChamferedSurface />
                <Text style={styles.emptyText}>No exercises in this view.</Text>
              </View>
            )}
          </>
        ) : null}
      </ScrollView>
      <Modal
        visible={addingExercise || editingExercise !== null}
        transparent
        animationType="slide"
        onRequestClose={closeExerciseModal}
      >
        <View style={styles.backdrop}>
          <View style={[styles.modalPanel, styles.exerciseModalPanel]}>
            <ElectricFrame
              variant="feature"
              cutoutColor={colors.modalBackdrop}
            />
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>
                {editingExercise ? 'Edit Exercise' : 'Add Exercise'}
              </Text>
              <Pressable
                onPress={closeExerciseModal}
                style={styles.close}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X color={colors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView
              style={styles.exerciseModalBody}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <ChamferedTextInput
                value={exerciseName}
                onChangeText={setExerciseName}
                style={styles.notesInput}
                frameStyle={styles.notesInputFrame}
                fill={colors.background}
                placeholder="Exercise name"
                placeholderTextColor={colors.textMuted}
                accessibilityLabel="Exercise name"
              />
              {editingExercise ? (
                <>
                  <Text style={styles.modalFieldLabel}>Muscle group</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.groupPicker}
                  >
                    {groupOptions.map((group) => (
                      <Pressable
                        key={group.id}
                        style={[
                          styles.filter,
                          exerciseGroupId === group.id && styles.filterActive,
                        ]}
                        onPress={() => void chooseExerciseGroup(group.id)}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: exerciseGroupId === group.id,
                        }}
                        accessibilityLabel={group.name}
                      >
                        <ChamferedFill
                          tone={
                            exerciseGroupId === group.id ? 'accent' : 'surface'
                          }
                        />
                        <Text
                          style={[
                            styles.filterText,
                            exerciseGroupId === group.id &&
                              styles.filterTextActive,
                          ]}
                        >
                          {group.name}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  {!classificationReady && !error ? (
                    <ThunderbellLoader />
                  ) : null}
                </>
              ) : null}
              {exerciseSubdivisions.length || editingExercise ? (
                <View style={styles.modalFilters}>
                  <Pressable
                    style={[
                      styles.filter,
                      !exerciseSubdivision && styles.filterActive,
                    ]}
                    onPress={() => setExerciseSubdivision(null)}
                  >
                    <ChamferedFill
                      tone={!exerciseSubdivision ? 'accent' : 'surface'}
                    />
                    <Text
                      style={[
                        styles.filterText,
                        !exerciseSubdivision && styles.filterTextActive,
                      ]}
                    >
                      Whole group
                    </Text>
                  </Pressable>
                  {exerciseSubdivisions.map((item) => (
                    <Pressable
                      key={item.id}
                      style={[
                        styles.filter,
                        exerciseSubdivision === item.id && styles.filterActive,
                      ]}
                      onPress={() => setExerciseSubdivision(item.id)}
                    >
                      <ChamferedFill
                        tone={
                          exerciseSubdivision === item.id ? 'accent' : 'surface'
                        }
                      />
                      <Text
                        style={[
                          styles.filterText,
                          exerciseSubdivision === item.id &&
                            styles.filterTextActive,
                        ]}
                      >
                        {anatomyDisplayName(item.name)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <Text style={styles.modalFieldLabel}>Also trains</Text>
              <Text style={styles.captionText}>
                Link this same exercise to every other muscle region it works.
              </Text>
              {!targetsAvailable ? (
                <Text style={styles.notice}>
                  Additional muscle links need the pending database migration.
                </Text>
              ) : null}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.groupPicker}
              >
                {groupOptions.map((group) => (
                  <Pressable
                    key={group.id}
                    onPress={() => setSecondaryGroupId(group.id)}
                    style={[
                      styles.filter,
                      secondaryGroupId === group.id && styles.filterActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: secondaryGroupId === group.id,
                    }}
                  >
                    <ChamferedFill
                      tone={
                        secondaryGroupId === group.id ? 'accent' : 'surface'
                      }
                    />
                    <Text
                      style={[
                        styles.filterText,
                        secondaryGroupId === group.id &&
                          styles.filterTextActive,
                      ]}
                    >
                      {group.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              {secondaryGroupId ? (
                <View style={styles.modalFilters}>
                  {[
                    { id: null, name: 'Whole group' },
                    ...allSubdivisions.filter(
                      (item) => item.muscle_group_id === secondaryGroupId,
                    ),
                  ].map((item) => {
                    const target = {
                      muscle_group_id: secondaryGroupId,
                      muscle_subdivision_id: item.id,
                    };
                    const active = additionalTargets.some((entry) =>
                      sameTarget(entry, target),
                    );
                    return (
                      <Pressable
                        key={item.id ?? 'whole'}
                        onPress={() => toggleAdditionalTarget(target)}
                        disabled={!targetsAvailable || !targetsReady}
                        style={[styles.filter, active && styles.filterActive]}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: active }}
                      >
                        <ChamferedFill tone={active ? 'accent' : 'surface'} />
                        <Text
                          style={[
                            styles.filterText,
                            active && styles.filterTextActive,
                          ]}
                        >
                          {anatomyDisplayName(item.name)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
              {additionalTargets.length ? (
                <Text style={styles.captionText}>
                  Linked regions:{' '}
                  {additionalTargets
                    .map(
                      (target) =>
                        (groupOptions.find(
                          (group) => group.id === target.muscle_group_id,
                        )?.name ?? 'Muscle') +
                        (target.muscle_subdivision_id
                          ? ' / ' +
                            anatomyDisplayName(
                              allSubdivisions.find(
                                (item) =>
                                  item.id === target.muscle_subdivision_id,
                              )?.name ?? 'Region',
                            )
                          : ''),
                    )
                    .join(', ')}
                </Text>
              ) : null}
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Pressable
                style={styles.modalSave}
                onPress={() => void saveExercise()}
                disabled={
                  saving ||
                  !exerciseName.trim() ||
                  (editingExercise && !classificationReady) ||
                  !targetsReady
                }
                accessibilityRole="button"
              >
                <ChamferedFill tone="accent" />
                {saving ? (
                  <ThunderbellLoader
                    compact
                    color={colors.textOnAccent}
                    label="Saving exercise"
                  />
                ) : null}
                <Text style={styles.modalSaveText}>
                  {saving
                    ? 'Saving…'
                    : editingExercise
                      ? 'Save Changes'
                      : 'Save Exercise'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal
        visible={addingLabel}
        transparent
        animationType="slide"
        onRequestClose={() => setAddingLabel(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalPanel}>
            <ElectricFrame
              variant="feature"
              cutoutColor={colors.modalBackdrop}
            />
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>Add Group Label</Text>
              <Pressable
                onPress={() => setAddingLabel(false)}
                style={styles.close}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X color={colors.textPrimary} />
              </Pressable>
            </View>
            <ChamferedTextInput
              value={labelName}
              onChangeText={setLabelName}
              style={styles.notesInput}
              frameStyle={styles.notesInputFrame}
              fill={colors.background}
              placeholder="Label name"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Group label name"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable
              style={styles.modalSave}
              onPress={() => void saveLabel()}
              disabled={saving || !labelName.trim()}
              accessibilityRole="button"
            >
              <ChamferedFill tone="accent" />
              {saving ? (
                <ThunderbellLoader
                  compact
                  color={colors.textOnAccent}
                  label="Saving label"
                />
              ) : null}
              <Text style={styles.modalSaveText}>
                {saving ? 'Saving…' : 'Save Label'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    position: 'relative',
    width: '100%',
    padding: spacing.lg,
    paddingBottom: 100,
  },
  desktopContent: {
    maxWidth: 1220,
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
  },
  headerLightningOffset: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 540,
    transform: [{ translateX: spacing.xxl * 3 }],
  },
  accountButton: { top: spacing.lg, right: spacing.lg },
  back: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  heroHeading: { position: 'relative', minHeight: 145 },
  headerArtwork: {
    position: 'absolute',
    right: 0,
    top: -spacing.sm,
    width: '42%',
    height: 160,
  },
  desktopHeaderArtwork: { width: 215, height: 185, top: -spacing.lg },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrow: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    letterSpacing: 2,
    fontSize: typography.size.label,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.hero,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    maxWidth: '70%',
  },
  notice: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    marginBottom: spacing.md,
  },
  error: {
    color: colors.danger,
    fontFamily: typography.family.regular,
    marginBottom: spacing.md,
  },
  notesCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 19,
  },
  notesView: {
    minHeight: sizing.touchTarget,
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  notesText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  notesInputFrame: { marginTop: spacing.md },
  notesInput: {
    color: colors.textPrimary,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    padding: spacing.md,
    minHeight: 52,
  },
  saveNotes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizing.touchTarget,
    marginTop: spacing.sm,
  },
  actionText: { color: colors.accent, fontFamily: typography.family.semibold },
  filterRow: { gap: spacing.sm, marginBottom: spacing.xl },
  addLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizing.touchTarget,
    marginTop: -spacing.lg,
    marginBottom: spacing.lg,
  },
  filter: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterActive: {},
  filterText: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
  },
  filterTextActive: { color: colors.textOnAccent },
  exerciseHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizing.touchTarget,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
  },
  addButtonText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
  },
  searchInputFrame: { marginBottom: spacing.lg },
  searchInput: {
    color: colors.textPrimary,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 54,
    padding: spacing.md,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  exerciseOpen: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizing.touchTarget,
  },
  exerciseAction: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
    flex: 1,
  },
  empty: {
    padding: spacing.lg,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  modalPanel: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  exerciseModalPanel: {
    maxHeight: '85%',
  },
  exerciseModalBody: {
    flexShrink: 1,
  },
  modalHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 22,
  },
  close: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  modalFieldLabel: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  groupPicker: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  modalFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  modalSave: {
    minHeight: 50,
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  modalSaveText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
});
