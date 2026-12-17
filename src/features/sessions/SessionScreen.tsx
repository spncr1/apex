import { CompletionCelebration } from '../../components/CompletionCelebration';
import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Minus,
  X,
  Pause,
  Play,
  Plus,
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  ChamferedFill,
  chamferedForeground,
} from '../../components/ChamferedFill';
import { ChamferedSurface } from '../../components/ChamferedSurface';
import { ChamferedTextInput } from '../../components/ChamferedTextInput';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ArtworkFilterImage } from '../artwork/ArtworkFilterImage';
import { usePageArtwork } from '../artwork/useArtwork';
import { useIronManArtworkSize } from '../artwork/useIronManArtworkSize';

import { AccountButton } from '../../components/AccountButton';
import { ApexBrand } from '../../components/ApexBrand';
import {
  loadWorkoutSession,
  persistWorkoutSession,
  type SessionLoad,
} from '../../services/sessionRepository';
import { colors, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import type { ExerciseRow, SessionSnapshot } from '../../types/database';
import { useAuth } from '../auth/AuthProvider';
import { formatDay } from '../home/dates';
import {
  deleteCachedRead,
  getCachedRead,
  saveCachedRead,
} from './sessionStore';
import {
  activeMilliseconds,
  addSet,
  addSessionExercise,
  removeSessionExercise,
  replaceSessionExercise,
  removeLastSet,
  saveEditedSnapshot,
  finishSnapshot,
  isRunning,
  pauseSnapshot,
  resumeSnapshot,
  setComments,
  startSnapshot,
  updateSet,
} from './sessionEngine';

type SetDraft = { reps: string; weight: string; notes: string };
type SessionDraftCache = {
  sessionId: string;
  drafts: Record<string, SetDraft>;
  comments: string;
};
const stamp = () => new Date().toISOString();
const formatTimer = (milliseconds: number) => {
  const seconds = Math.floor(milliseconds / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
};

export function SessionScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date: string }>();
  const router = useRouter();
  const desktop = useDesktopLayout();
  const ironManSize = useIronManArtworkSize();
  const { accountId, status } = useAuth();
  const [loaded, setLoaded] = useState<SessionLoad | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [completionKind, setCompletionKind] = useState<
    'completed' | 'partial' | null
  >(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<{
    exerciseId: string | null;
    text: string;
  } | null>(null);
  const [savingExerciseId, setSavingExerciseId] = useState<string | null>(null);
  const [hoveredExerciseId, setHoveredExerciseId] = useState<string | null>(
    null,
  );
  const [savingEdits, setSavingEdits] = useState(false);
  const [now, setNow] = useState(stamp);
  const [drafts, setDrafts] = useState<Record<string, SetDraft>>({});
  const draftsRef = useRef<Record<string, SetDraft>>({});
  const [comments, setCommentsDraft] = useState('');
  const commentsRef = useRef('');
  const [editing, setEditing] = useState(false);
  const [exercisePicker, setExercisePicker] = useState<{
    kind: 'add' | 'replace';
    sourceId?: string;
  } | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [editBase, setEditBase] = useState<SessionSnapshot | null>(null);
  const busyRef = useRef(false);
  const draftKey = `session-draft:${id}`;

  const reload = useCallback(async () => {
    if (!accountId || !id || !date) return;
    setLoading(true);
    try {
      const result = await loadWorkoutSession(
        accountId,
        id,
        date,
        status === 'offline',
      );
      const savedDraft =
        result.snapshot?.session.status === 'in_progress'
          ? await getCachedRead<SessionDraftCache>(accountId, draftKey).catch(
              () => null,
            )
          : null;
      const matchingDraft =
        savedDraft?.sessionId === result.snapshot?.session.id
          ? savedDraft
          : null;
      const nextDrafts = Object.fromEntries(
        (result.snapshot?.sets ?? []).map((set) => [
          set.id,
          matchingDraft?.drafts[set.id] ?? {
            reps: set.actual_reps === null ? '' : String(set.actual_reps),
            weight:
              set.actual_weight_kg === null ? '' : String(set.actual_weight_kg),
            notes: set.notes ?? '',
          },
        ]),
      );
      const nextComments =
        matchingDraft?.comments ?? result.snapshot?.session.comments ?? '';
      draftsRef.current = nextDrafts;
      commentsRef.current = nextComments;
      setLoaded(result);
      setDrafts(nextDrafts);
      setCommentsDraft(nextComments);
      setMessage(result.error);
      return result;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not load session.',
      );
    } finally {
      setLoading(false);
    }
  }, [accountId, id, date, status, draftKey]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );
  useEffect(() => {
    const timer = setInterval(() => setNow(stamp()), 1000);
    return () => clearInterval(timer);
  }, []);

  const snapshot = editing
    ? (editBase ?? loaded?.snapshot ?? null)
    : (loaded?.snapshot ?? null);
  const editable = snapshot?.session.status === 'in_progress' || editing;
  const showCompletedHero =
    snapshot?.session.status === 'completed' && !editing;
  const { completedSession: completedArtwork } = usePageArtwork(
    'completedSession',
    showCompletedHero,
  );
  const running = snapshot ? isRunning(snapshot) : false;
  const exerciseCount =
    snapshot?.exercises.length ?? loaded?.plan?.exercises.length ?? 0;
  const workingSetCount =
    snapshot?.sets.length ??
    loaded?.plan?.exercises.reduce(
      (total, exercise) => total + exercise.sets.length,
      0,
    ) ??
    0;
  const availableExercises = (loaded?.catalog ?? []).filter(
    (exercise) =>
      exercise.owner_id === accountId &&
      !snapshot?.exercises.some((item) => item.exercise_id === exercise.id) &&
      exercise.name.toLowerCase().includes(exerciseSearch.trim().toLowerCase()),
  );

  async function persist(next: SessionSnapshot, keepCurrentEdit = false) {
    if (!accountId) return;
    const syncState = await persistWorkoutSession(
      accountId,
      next,
      status === 'signed_in',
      keepCurrentEdit,
    );
    setLoaded((current) =>
      current ? { ...current, snapshot: next, syncState } : current,
    );
    return syncState;
  }

  function showSaveError(error: unknown, fallback: string) {
    if (
      error instanceof Error &&
      error.message === 'Resolve this session conflict before editing it.'
    ) {
      setLoaded((current) =>
        current ? { ...current, syncState: 'conflict' } : current,
      );
      setMessage('Save your session edits to keep this workout version.');
      return;
    }
    setMessage(error instanceof Error ? error.message : fallback);
  }

  async function act(
    operation: () => SessionSnapshot,
    clearDraft = false,
    keepCurrentEdit = false,
  ): Promise<'clean' | 'pending' | false> {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const syncState = await persist(operation(), keepCurrentEdit);
      if (clearDraft && accountId)
        await deleteCachedRead(accountId, draftKey).catch(() => {});
      return syncState ?? false;
    } catch (error) {
      showSaveError(error, 'Could not save session.');
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function rememberDraft(
    nextDrafts: Record<string, SetDraft>,
    nextComments: string,
    base = snapshot,
  ) {
    if (!accountId || !base || base.session.status !== 'in_progress') return;
    const changedDrafts = Object.fromEntries(
      base.sets
        .filter((set) => {
          const draft = nextDrafts[set.id];
          if (!draft) return false;
          const reps = draft.reps.trim();
          const weight = draft.weight.trim();
          const repsMatch = reps
            ? /^\d+$/.test(reps) && Number(reps) === set.actual_reps
            : set.actual_reps === null;
          const weightMatch = weight
            ? /^\d+(\.\d{1,2})?$/.test(weight) &&
              Number(weight) === set.actual_weight_kg
            : set.actual_weight_kg === null;
          return (
            !repsMatch ||
            !weightMatch ||
            (draft.notes.trim() || null) !== set.notes
          );
        })
        .map((set) => [set.id, nextDrafts[set.id]]),
    );
    const operation =
      Object.keys(changedDrafts).length ||
      nextComments !== (base.session.comments ?? '')
        ? saveCachedRead(accountId, draftKey, {
            sessionId: base.session.id,
            drafts: changedDrafts,
            comments: nextComments,
          } satisfies SessionDraftCache)
        : deleteCachedRead(accountId, draftKey);
    void operation.catch(() => {
      setMessage('Could not keep a local draft. Tap Save before leaving.');
    });
  }

  function foldDrafts(
    base: SessionSnapshot,
    exerciseId?: string,
  ): SessionSnapshot {
    let next = setComments(base, commentsRef.current, stamp());
    for (const set of base.sets) {
      if (exerciseId && set.session_exercise_id !== exerciseId) continue;
      const draft = draftsRef.current[set.id];
      if (!draft) continue;
      const reps = draft.reps.trim();
      const weight = draft.weight.trim();
      if ((reps === '') !== (weight === ''))
        throw new Error(
          `Enter both reps and weight for set ${set.set_number}.`,
        );
      if (reps && (!/^\d+$/.test(reps) || !/^\d+(\.\d{1,2})?$/.test(weight)))
        throw new Error('Use valid reps and weight values.');
      next = updateSet(
        next,
        set.id,
        {
          actual_reps: reps ? Number(reps) : null,
          actual_weight_kg: weight ? Number(weight) : null,
          notes: draft.notes.trim() || null,
        },
        stamp(),
      );
    }
    return next;
  }

  async function saveExerciseDrafts(exerciseId: string) {
    if (!snapshot || !editable || busyRef.current) return;
    let next: SessionSnapshot;
    try {
      next = foldDrafts(snapshot, exerciseId);
      if (editing) next = saveEditedSnapshot(next, stamp());
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not save set entries.',
      );
      return;
    }
    setSavingExerciseId(exerciseId);
    setSaveNotice(null);
    const syncState = await act(() => next, false, true);
    setSavingExerciseId(null);
    if (!syncState) return;
    setSaveNotice({
      exerciseId,
      text:
        syncState === 'clean'
          ? 'Saved and synced.'
          : 'Saved on this device. Sync pending.',
    });
    if (editing) setEditBase(next);
    else rememberDraft(draftsRef.current, commentsRef.current, next);
  }

  async function beginEdit() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const latest = await reload();
      if (latest?.snapshot) {
        setEditBase(latest.snapshot);
        setEditing(true);
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function saveEdits() {
    if (!snapshot || !editing || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setSavingEdits(true);
    setSaveNotice(null);
    setMessage(null);
    try {
      const syncState = await persist(
        saveEditedSnapshot(foldDrafts(snapshot), stamp()),
        true,
      );
      if (syncState)
        setSaveNotice({
          exerciseId: null,
          text:
            syncState === 'clean'
              ? 'Session changes saved and synced.'
              : 'Session changes saved on this device. Sync pending.',
        });
      if (accountId)
        await deleteCachedRead(accountId, draftKey).catch(() => {});
      setEditing(false);
      setEditBase(null);
    } catch (error) {
      showSaveError(error, 'Could not save session changes.');
    } finally {
      busyRef.current = false;
      setBusy(false);
      setSavingEdits(false);
    }
  }

  function finish() {
    if (!snapshot || !editable) return;
    let next: SessionSnapshot;
    try {
      next = finishSnapshot(foldDrafts(snapshot), stamp());
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not finish session.',
      );
      return;
    }
    const detail =
      next.session.status === 'partial'
        ? 'This will be partial because at least one exercise has no logged working set.'
        : 'Your logged workout will be marked complete.';
    const commitFinish = async () => {
      const saved = await act(() => next, true);
      if (saved)
        setCompletionKind(
          next.session.status === 'partial' ? 'partial' : 'completed',
        );
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`Finish session?\n\n${detail}`)) void commitFinish();
      return;
    }
    Alert.alert('Finish session?', detail, [
      { text: 'Keep logging', style: 'cancel' },
      { text: 'Finish', onPress: () => void commitFinish() },
    ]);
  }

  async function removeExerciseSet(exerciseId: string) {
    if (!snapshot || !editable || busyRef.current) return;
    const lastSet = snapshot.sets
      .filter((set) => set.session_exercise_id === exerciseId)
      .sort((a, b) => b.set_number - a.set_number)[0];
    if (!lastSet) return;
    const draft = draftsRef.current[lastSet.id];
    const hasEntries =
      lastSet.actual_reps !== null ||
      lastSet.actual_weight_kg !== null ||
      !!lastSet.notes ||
      !!draft?.reps ||
      !!draft?.weight ||
      !!draft?.notes;
    if (hasEntries) {
      const prompt = `Remove set ${lastSet.set_number} and its logged data?`;
      const confirmed =
        Platform.OS === 'web'
          ? window.confirm(prompt)
          : await new Promise<boolean>((resolve) =>
              Alert.alert('Remove Set', prompt, [
                {
                  text: 'Cancel',
                  style: 'cancel',
                  onPress: () => resolve(false),
                },
                {
                  text: 'Remove',
                  style: 'destructive',
                  onPress: () => resolve(true),
                },
              ]),
            );
      if (!confirmed) return;
    }
    if (editing) {
      setEditBase(removeLastSet(snapshot, exerciseId, stamp()));
    } else {
      const saved = await act(
        () => removeLastSet(snapshot, exerciseId, stamp()),
        false,
        loaded?.syncState === 'conflict',
      );
      if (!saved) return;
    }
    const nextDrafts = { ...draftsRef.current };
    delete nextDrafts[lastSet.id];
    draftsRef.current = nextDrafts;
    setDrafts(nextDrafts);
    rememberDraft(nextDrafts, commentsRef.current);
  }

  function keepRelevantDrafts(next: SessionSnapshot) {
    const ids = new Set(next.sets.map((set) => set.id));
    const retained = Object.fromEntries(
      Object.entries(draftsRef.current).filter(([setId]) => ids.has(setId)),
    );
    draftsRef.current = retained;
    setDrafts(retained);
    rememberDraft(retained, commentsRef.current, next);
  }

  async function confirmExerciseRemoval(name: string): Promise<boolean> {
    const prompt = `Remove ${name} from this session? Its unlogged set targets will be removed. Your exercise library and previous workouts will stay unchanged.`;
    if (Platform.OS === 'web') return window.confirm(prompt);
    return new Promise<boolean>((resolve) =>
      Alert.alert('Remove exercise?', prompt, [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => resolve(true),
        },
      ]),
    );
  }

  async function removeExerciseFromSession(sessionExerciseId: string) {
    if (!snapshot || !editable || busyRef.current) return;
    let next: SessionSnapshot;
    try {
      const base = foldDrafts(snapshot, sessionExerciseId);
      next = removeSessionExercise(base, sessionExerciseId, stamp());
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not remove exercise.',
      );
      return;
    }
    const name =
      snapshot.exercises.find((item) => item.id === sessionExerciseId)
        ?.name_snapshot ?? 'exercise';
    if (!(await confirmExerciseRemoval(name))) return;
    let syncState: 'clean' | 'pending' | null = null;
    if (editing) {
      setEditBase(next);
    } else {
      syncState = (await act(() => next, false, true)) || null;
      if (!syncState) return;
    }
    keepRelevantDrafts(next);
    setSaveNotice(null);
    setMessage(
      editing
        ? 'Exercise removed. Save Changes to keep it.'
        : syncState === 'clean'
          ? 'Exercise removed and synced.'
          : 'Exercise removed on this device. Sync pending.',
    );
  }

  function closeExercisePicker() {
    setExercisePicker(null);
    setExerciseSearch('');
  }

  async function chooseSessionExercise(exercise: ExerciseRow) {
    if (!snapshot || !editable || !exercisePicker || busyRef.current) return;
    let next: SessionSnapshot;
    let retainedLoggedExercise = false;
    try {
      if (exercisePicker.kind === 'replace' && exercisePicker.sourceId) {
        const base = foldDrafts(snapshot, exercisePicker.sourceId);
        retainedLoggedExercise = base.sets.some(
          (set) =>
            set.session_exercise_id === exercisePicker.sourceId &&
            (set.actual_reps !== null ||
              set.actual_weight_kg !== null ||
              !!set.notes),
        );
        next = replaceSessionExercise(
          base,
          exercisePicker.sourceId,
          exercise,
          stamp(),
        );
      } else {
        next = addSessionExercise(snapshot, exercise, stamp());
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not change exercise.',
      );
      closeExercisePicker();
      return;
    }
    let syncState: 'clean' | 'pending' | null = null;
    if (editing) {
      setEditBase(next);
    } else {
      syncState = (await act(() => next, false, true)) || null;
      if (!syncState) {
        closeExercisePicker();
        return;
      }
    }
    keepRelevantDrafts(next);
    closeExercisePicker();
    setSaveNotice(null);
    const result = editing
      ? 'Save Changes to keep it.'
      : syncState === 'clean'
        ? 'Saved and synced.'
        : 'Saved on this device. Sync pending.';
    setMessage(
      retainedLoggedExercise
        ? `Kept the logged sets under the original exercise and added ${exercise.name}. ${result}`
        : `Exercise updated in this session. ${result}`,
    );
  }

  function leaveSession() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/plan');
    }
  }

  async function openExercise(exerciseId: string) {
    if (accountId && snapshot?.session.status === 'in_progress') {
      try {
        await saveCachedRead(accountId, draftKey, {
          sessionId: snapshot.session.id,
          drafts: draftsRef.current,
          comments: commentsRef.current,
        } satisfies SessionDraftCache);
      } catch {
        setMessage('Could not keep a local draft. Tap Save before leaving.');
        return;
      }
    }
    router.push({
      pathname: '/session/exercise/[id]',
      params: { id: exerciseId },
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          desktop && styles.desktopContent,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <ElectricAtmosphere />
        <View style={styles.top}>
          <Pressable
            onPress={leaveSession}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChamferedSurface />
            <ArrowLeft color={colors.textPrimary} />
          </Pressable>
          <ApexBrand />
          <AccountButton style={styles.accountButton} />
        </View>
        {loading ? (
          <ThunderbellLoader style={styles.loader} />
        ) : (
          <>
            <View
              style={[
                showCompletedHero && styles.completedHeading,
                showCompletedHero &&
                  completedArtwork.hero === 'iron-man' && {
                    minHeight: ironManSize.height,
                  },
              ]}
            >
              {showCompletedHero ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.completedHeroArtwork,
                    completedArtwork.hero === 'iron-man' && {
                      ...ironManSize,
                      right: desktop
                        ? -spacing.lg
                        : -(spacing.xxl + spacing.xl + spacing.lg),
                    },
                  ]}
                >
                  <ArtworkFilterImage
                    source={completedArtwork.source}
                    style={styles.completedHeroImage}
                    resizeMode="contain"
                    filters={completedArtwork.filters}
                  />
                  <Svg
                    style={styles.completedHeroFade}
                    width="100%"
                    height="100%"
                  >
                    <Defs>
                      <LinearGradient
                        id="completedHeroFade"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <Stop
                          offset="0"
                          stopColor={colors.background}
                          stopOpacity="1"
                        />
                        <Stop
                          offset="0.35"
                          stopColor={colors.background}
                          stopOpacity="0.65"
                        />
                        <Stop
                          offset="0.75"
                          stopColor={colors.background}
                          stopOpacity="0"
                        />
                      </LinearGradient>
                    </Defs>
                    <Rect
                      width="100%"
                      height="100%"
                      fill="url(#completedHeroFade)"
                    />
                  </Svg>
                </View>
              ) : null}
              <View style={showCompletedHero && styles.completedHeadingCopy}>
                <Text style={styles.eyebrow}>WORKOUT SESSION</Text>
                <Text style={styles.title}>
                  {loaded?.plan?.plan.name_snapshot ?? 'Workout'}
                </Text>
                <Text style={styles.sub}>
                  {date ? formatDay(new Date(`${date}T12:00:00`)) : ''} ·{' '}
                  {loaded?.plan?.plan.goal_snapshot ?? 'Workout'}
                </Text>
                {loaded?.plan || snapshot ? (
                  <Text style={styles.sessionTotals}>
                    {exerciseCount} exercises · {workingSetCount} working sets
                  </Text>
                ) : null}
              </View>
            </View>
            {message ? <Text style={styles.message}>{message}</Text> : null}
            {saveNotice?.exerciseId === null ? (
              <Text style={styles.saveNotice} accessibilityLiveRegion="polite">
                {saveNotice.text}
              </Text>
            ) : null}
            {!loaded?.plan && !snapshot ? (
              <Text style={styles.message}>
                This workout is not available in the saved plan. Open Plan while
                online, then try again.
              </Text>
            ) : null}
            <View style={styles.timerCard}>
              <ElectricFrame variant="feature" />
              <View style={styles.timerLine}>
                <Clock3 color={colors.accent} size={26} />
                <Text style={styles.timer}>
                  {snapshot
                    ? formatTimer(activeMilliseconds(snapshot, now))
                    : '00:00:00'}
                </Text>
              </View>
              {!snapshot && loaded?.plan?.plan.status === 'planned' ? (
                <Pressable
                  style={styles.primary}
                  disabled={busy}
                  onPress={() =>
                    void act(() =>
                      startSnapshot(accountId!, loaded.plan!, stamp()),
                    )
                  }
                  accessibilityRole="button"
                >
                  <ChamferedFill tone="accent" />
                  <Play
                    color={colors.textOnAccent}
                    style={chamferedForeground}
                  />
                  <Text style={styles.primaryText}>Start</Text>
                </Pressable>
              ) : snapshot?.session.status === 'in_progress' &&
                loaded?.syncState !== 'conflict' ? (
                <Pressable
                  style={styles.primary}
                  disabled={busy}
                  onPress={() =>
                    void act(() =>
                      running
                        ? pauseSnapshot(snapshot!, stamp())
                        : resumeSnapshot(snapshot!, stamp()),
                    )
                  }
                  accessibilityRole="button"
                >
                  <ChamferedFill tone="accent" />
                  {running ? (
                    <Pause
                      color={colors.textOnAccent}
                      style={chamferedForeground}
                    />
                  ) : (
                    <Play
                      color={colors.textOnAccent}
                      style={chamferedForeground}
                    />
                  )}
                  <Text style={styles.primaryText}>
                    {running ? 'Pause' : 'Resume'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {snapshot && snapshot.session.status !== 'in_progress' ? (
              <Pressable
                style={styles.editButton}
                onPress={() => {
                  if (editing) {
                    setEditing(false);
                    setEditBase(null);
                    void reload();
                  } else {
                    void beginEdit();
                  }
                }}
                accessibilityRole="button"
              >
                <Text style={styles.editText}>
                  {editing ? 'Cancel Edit' : 'Edit Session'}
                </Text>
              </Pressable>
            ) : null}
            {snapshot ? (
              <>
                <View style={styles.commentsCard}>
                  <ElectricFrame variant="feature" />
                  <Text style={styles.sectionTitle}>Workout Comments</Text>
                  <ChamferedTextInput
                    multiline
                    maxLength={500}
                    value={comments}
                    onChangeText={(value) => {
                      commentsRef.current = value;
                      setCommentsDraft(value);
                      setSaveNotice(null);
                      rememberDraft(draftsRef.current, value);
                    }}
                    editable={editable && !busy}
                    placeholder="Add notes for this workout..."
                    placeholderTextColor={colors.textMuted}
                    style={styles.commentsInput}
                    frameStyle={styles.commentsInputFrame}
                    fill="none"
                    accessibilityLabel="Workout comments"
                  />
                  <Text style={styles.count}>{comments.length} / 500</Text>
                </View>
                {editable ? (
                  <View style={styles.exerciseListHeader}>
                    <Text style={styles.sectionTitle}>Exercises</Text>
                    <Pressable
                      style={styles.exerciseAction}
                      disabled={busy}
                      onPress={() => setExercisePicker({ kind: 'add' })}
                      accessibilityRole="button"
                      accessibilityLabel="Add exercise to session"
                    >
                      <ChamferedSurface />
                      <Plus size={18} color={colors.accent} />
                      <Text style={styles.exerciseActionText}>
                        Add exercise
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
                {snapshot.exercises.map((exercise, index) => (
                  <View key={exercise.id} style={styles.exercise}>
                    <Text style={styles.eyebrow}>EXERCISE #{index + 1}</Text>
                    <Pressable
                      style={styles.exerciseNameLink}
                      disabled={busy}
                      onPress={() => void openExercise(exercise.exercise_id)}
                      onHoverIn={() => setHoveredExerciseId(exercise.id)}
                      onHoverOut={() => setHoveredExerciseId(null)}
                      accessibilityRole="link"
                      accessibilityLabel={
                        'View ' + exercise.name_snapshot + ' exercise details'
                      }
                    >
                      {({ pressed }) => (
                        <Text
                          style={[
                            styles.exerciseName,
                            (pressed || hoveredExerciseId === exercise.id) &&
                              styles.exerciseNameActive,
                          ]}
                        >
                          {exercise.name_snapshot}
                        </Text>
                      )}
                    </Pressable>
                    {editable ? (
                      <View style={styles.exerciseActions}>
                        <Pressable
                          style={styles.exerciseAction}
                          disabled={busy}
                          onPress={() =>
                            setExercisePicker({
                              kind: 'replace',
                              sourceId: exercise.id,
                            })
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Replace ${exercise.name_snapshot}`}
                        >
                          <ChamferedSurface />
                          <Text style={styles.exerciseActionText}>
                            Replace exercise
                          </Text>
                        </Pressable>
                        <Pressable
                          style={styles.exerciseAction}
                          disabled={busy}
                          onPress={() =>
                            void removeExerciseFromSession(exercise.id)
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${exercise.name_snapshot} from session`}
                        >
                          <ChamferedSurface />
                          <Text style={styles.exerciseRemoveText}>
                            Remove from session
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                    <View style={styles.tableHead}>
                      <Text style={styles.setCol}>Set</Text>
                      <Text style={[styles.numericHeading, styles.repsCol]}>
                        Reps
                      </Text>
                      <Text
                        style={[styles.numericHeading, styles.weightCol]}
                        numberOfLines={1}
                      >
                        Weight (kg)
                      </Text>
                      <Text style={styles.noteCol}>Notes</Text>
                    </View>
                    {snapshot.sets
                      .filter((set) => set.session_exercise_id === exercise.id)
                      .sort((a, b) => a.set_number - b.set_number)
                      .map((set) => {
                        const draft = drafts[set.id] ?? {
                          reps: '',
                          weight: '',
                          notes: '',
                        };
                        const change = (values: Partial<SetDraft>) => {
                          const nextDrafts = {
                            ...draftsRef.current,
                            [set.id]: {
                              ...(draftsRef.current[set.id] ?? draft),
                              ...values,
                            },
                          };
                          draftsRef.current = nextDrafts;
                          setDrafts(nextDrafts);
                          setSaveNotice(null);
                          rememberDraft(nextDrafts, commentsRef.current);
                        };
                        return (
                          <View key={set.id} style={styles.setBlock}>
                            <View style={styles.setRow}>
                              <View style={styles.setBadgeFrame}>
                                <ChamferedSurface
                                  fill={colors.accent}
                                  stroke="none"
                                />
                                <Text style={styles.setBadge}>
                                  {set.set_number}
                                </Text>
                              </View>
                              <ChamferedTextInput
                                frameStyle={styles.repsInput}
                                style={[styles.input, styles.numberInput]}
                                value={draft.reps}
                                onChangeText={(value) =>
                                  change({ reps: value })
                                }
                                editable={editable && !busy}
                                keyboardType="number-pad"
                                accessibilityLabel={`Set ${set.set_number} reps`}
                              />
                              <ChamferedTextInput
                                frameStyle={styles.weightInput}
                                style={[styles.input, styles.numberInput]}
                                value={draft.weight}
                                onChangeText={(value) =>
                                  change({ weight: value })
                                }
                                editable={editable && !busy}
                                keyboardType="decimal-pad"
                                accessibilityLabel={`Set ${set.set_number} weight in kilograms`}
                              />
                              <ChamferedTextInput
                                frameStyle={styles.notesInput}
                                style={styles.input}
                                value={draft.notes}
                                onChangeText={(value) =>
                                  change({ notes: value })
                                }
                                editable={editable && !busy}
                                placeholder="Notes"
                                placeholderTextColor={colors.textMuted}
                                accessibilityLabel={`Set ${set.set_number} notes`}
                              />
                            </View>
                          </View>
                        );
                      })}
                    {editable ? (
                      <>
                        <View style={styles.setActions}>
                          <Pressable
                            style={styles.addButton}
                            disabled={busy}
                            onPress={() => {
                              setSaveNotice(null);
                              const change = () =>
                                addSet(snapshot, exercise.id, stamp());
                              if (editing) setEditBase(change());
                              else
                                void act(
                                  change,
                                  false,
                                  loaded?.syncState === 'conflict',
                                );
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Add Set"
                          >
                            <ChamferedSurface stroke={colors.accent} />
                            <Plus color={colors.accent} size={20} />
                            <Text style={styles.addText}>Add Set</Text>
                          </Pressable>
                          <Pressable
                            style={styles.removeButton}
                            disabled={
                              busy ||
                              !snapshot.sets.some(
                                (set) =>
                                  set.session_exercise_id === exercise.id,
                              )
                            }
                            onPress={() => {
                              setSaveNotice(null);
                              void removeExerciseSet(exercise.id);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Remove last set"
                          >
                            <ChamferedSurface stroke={colors.danger} />
                            <Minus color={colors.danger} size={20} />
                            <Text style={styles.removeText}>Remove Set</Text>
                          </Pressable>
                          <Pressable
                            style={[
                              styles.saveSetButton,
                              savingExerciseId === exercise.id &&
                                styles.savePressed,
                            ]}
                            disabled={busy}
                            onPress={() => void saveExerciseDrafts(exercise.id)}
                            accessibilityRole="button"
                            accessibilityLabel="Save session entries"
                          >
                            <ChamferedFill tone="accent" />
                            {savingExerciseId === exercise.id ? (
                              <ThunderbellLoader
                                compact
                                color={colors.textOnAccent}
                                label="Saving sets"
                              />
                            ) : null}
                            <Text style={styles.saveSetText}>
                              {savingExerciseId === exercise.id
                                ? 'Saving…'
                                : saveNotice?.exerciseId === exercise.id
                                  ? 'Saved'
                                  : 'Save'}
                            </Text>
                          </Pressable>
                        </View>
                        {saveNotice?.exerciseId === exercise.id ? (
                          <Text
                            style={styles.saveNotice}
                            accessibilityLiveRegion="polite"
                          >
                            {saveNotice.text}
                          </Text>
                        ) : null}
                      </>
                    ) : null}
                  </View>
                ))}
              </>
            ) : null}
            {editable ? (
              <Pressable
                style={[styles.finish, savingEdits && styles.savePressed]}
                disabled={busy}
                onPress={editing ? () => void saveEdits() : finish}
                accessibilityRole="button"
              >
                <ChamferedFill tone="accent" />
                {busy ? (
                  <ThunderbellLoader
                    compact
                    color={colors.textOnAccent}
                    label="Saving session"
                  />
                ) : (
                  <CheckCircle2
                    color={colors.textOnAccent}
                    size={27}
                    style={chamferedForeground}
                  />
                )}
                <Text style={styles.finishText}>
                  {savingEdits
                    ? 'Saving…'
                    : editing
                      ? 'Save Changes'
                      : 'Finish Session'}
                </Text>
              </Pressable>
            ) : null}
          </>
        )}
      </ScrollView>
      <Modal
        visible={exercisePicker !== null}
        transparent
        animationType="slide"
        onRequestClose={closeExercisePicker}
      >
        <View style={styles.pickerBackdrop}>
          <View style={styles.pickerCard}>
            <ElectricFrame
              variant="feature"
              cutoutColor={colors.modalBackdrop}
            />
            <View style={styles.pickerHeader}>
              <Text style={styles.sectionTitle}>
                {exercisePicker?.kind === 'replace'
                  ? 'Replace exercise'
                  : 'Add exercise'}
              </Text>
              <Pressable
                style={styles.pickerClose}
                onPress={closeExercisePicker}
                accessibilityRole="button"
                accessibilityLabel="Close exercise picker"
              >
                <X color={colors.textPrimary} />
              </Pressable>
            </View>
            <ChamferedTextInput
              value={exerciseSearch}
              onChangeText={setExerciseSearch}
              style={styles.pickerSearch}
              frameStyle={styles.pickerSearchFrame}
              fill="none"
              placeholder="Search your exercises"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Search exercises"
            />
            <Text style={styles.pickerHint}>
              Logged sets stay with their original exercise.
            </Text>
            <ScrollView keyboardShouldPersistTaps="handled">
              {availableExercises.map((exercise) => (
                <Pressable
                  key={exercise.id}
                  style={styles.pickerRow}
                  disabled={busy}
                  onPress={() => void chooseSessionExercise(exercise)}
                  accessibilityRole="button"
                  accessibilityLabel={`Choose ${exercise.name}`}
                >
                  <Text style={styles.pickerRowText}>{exercise.name}</Text>
                  <Plus size={18} color={colors.accent} />
                </Pressable>
              ))}
              {!availableExercises.length ? (
                <Text style={styles.pickerHint}>No exercises available.</Text>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
      {completionKind ? (
        <CompletionCelebration
          partial={completionKind === 'partial'}
          onDone={() => setCompletionKind(null)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  editButton: {
    minHeight: sizing.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  editText: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
  },
  safe: { flex: 1, backgroundColor: colors.background },
  top: {
    alignItems: 'center',
  },
  accountButton: { top: 0, right: 0 },
  back: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: { marginTop: spacing.xxl },
  completedHeading: {
    minHeight: 190,
    position: 'relative',
    justifyContent: 'center',
  },
  completedHeadingCopy: { zIndex: 1 },
  completedHeroArtwork: {
    position: 'absolute',
    top: 0,
    right: -spacing.lg,
    width: 190,
    height: 190,
  },
  completedHeroImage: { width: '100%', height: '100%', opacity: 0.78 },
  completedHeroFade: { ...StyleSheet.absoluteFill },
  content: {
    position: 'relative',
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  desktopContent: {
    width: '100%',
    maxWidth: 1220,
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
  },
  eyebrow: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
    letterSpacing: 2,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.hero,
    marginTop: spacing.xs,
  },
  sub: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    marginTop: spacing.sm,
  },
  sessionTotals: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    marginTop: spacing.sm,
  },
  message: {
    color: colors.warning,
    marginTop: spacing.md,
    fontFamily: typography.family.regular,
  },
  timerCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  timerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  timer: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.title,
  },
  primary: {
    minHeight: 54,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primaryText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  commentsCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 20,
  },
  commentsInputFrame: { marginTop: spacing.md },
  commentsInput: {
    color: colors.textPrimary,
    minHeight: 76,
    textAlignVertical: 'top',
    padding: spacing.md,
    fontFamily: typography.family.regular,
  },
  count: { color: colors.textMuted, textAlign: 'right', marginTop: spacing.xs },
  exerciseListHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  exerciseActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  exerciseAction: {
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  exerciseActionText: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
  },
  exerciseRemoveText: {
    color: colors.danger,
    fontFamily: typography.family.semibold,
  },
  pickerBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.modalBackdrop,
  },
  pickerCard: {
    maxHeight: '75%',
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pickerClose: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerSearchFrame: { marginVertical: spacing.md },
  pickerSearch: {
    minHeight: sizing.touchTarget,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
  },
  pickerHint: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    marginBottom: spacing.sm,
  },
  pickerRow: {
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
  },
  pickerRowText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    flexShrink: 1,
  },
  exercise: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
  },
  exerciseName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 22,
    marginTop: spacing.xs,
  },
  exerciseNameLink: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    maxWidth: '100%',
    minHeight: sizing.touchTarget,
  },
  exerciseNameActive: {
    color: colors.accent,
    textDecorationLine: 'underline',
  },
  tableHead: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  setCol: {
    width: 40,
    flexShrink: 0,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
  },
  numericHeading: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    textAlign: 'center',
  },
  repsCol: { width: 44 },
  weightCol: { width: 80, marginLeft: -8, marginRight: -8, fontSize: 13 },
  noteCol: {
    flex: 1,
    minWidth: 0,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
  },
  setBlock: { marginBottom: spacing.sm },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  setBadgeFrame: {
    position: 'relative',
    zIndex: 0,
    width: 40,
    flexShrink: 0,
  },
  setBadge: {
    textAlign: 'center',
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    paddingVertical: spacing.sm,
  },
  input: {
    minHeight: sizing.touchTarget,
    minWidth: 0,
    color: colors.textPrimary,
    fontFamily: typography.family.regular,
    paddingHorizontal: spacing.sm,
  },
  numberInput: { textAlign: 'center' },
  repsInput: { width: 44 },
  weightInput: { width: 64 },
  notesInput: { flex: 1, minWidth: 0 },
  setActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  addButton: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addText: { color: colors.accent, fontFamily: typography.family.semibold },
  removeButton: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  removeText: { color: colors.danger, fontFamily: typography.family.semibold },
  saveSetButton: {
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    gap: spacing.xs,
    minWidth: 60,
    marginLeft: 'auto',
    paddingHorizontal: spacing.sm,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveSetText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
  },
  savePressed: { opacity: 0.65 },
  saveNotice: {
    color: colors.success,
    fontFamily: typography.family.semibold,
    marginTop: spacing.sm,
  },
  finish: {
    minHeight: 58,
    backgroundColor: 'transparent',
    marginTop: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  finishText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: 20,
  },
});
