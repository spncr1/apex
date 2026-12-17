import {
  MotionCollapse,
  RotatingChevron,
} from '../../components/MotionCollapse';
import { AnimatedNumber } from '../../components/AnimatedProgress';
import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Layers3,
  ListChecks,
  Trophy,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenFrame } from '../../components/ScreenFrame';
import { ChamferedFill } from '../../components/ChamferedFill';
import { ElectricFrame } from '../../components/ElectricFrame';
import { ChamferedSurface } from '../../components/ChamferedSurface';
import { usePageArtwork } from '../artwork/useArtwork';
import { progressRecordAlternates } from '../artwork/artworkLibrary';
import { CardArtwork } from '../artwork/ArtworkLayers';
import {
  loadProgress,
  progressRange,
  type ProgressLoad,
  type ProgressPeriod,
} from '../../services/progressRepository';
import { colors, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import { useAuth } from '../auth/AuthProvider';
import { dateKey, formatSessionDate } from '../home/dates';
import type { ExerciseBestRow, ProgressSummary } from './progressMetrics';

export function ProgressScreen() {
  const router = useRouter();
  const desktop = useDesktopLayout();
  const { progressHeader: headerArtwork, progressRecord: recordArtwork } =
    usePageArtwork('progress');
  const recordArtworks = useMemo(() => {
    const usedHeroes = new Set([headerArtwork.hero]);
    const usedSources = new Set<number>();
    const start =
      Math.abs(recordArtwork.source + headerArtwork.source) %
      progressRecordAlternates.length;
    const alternates = [
      ...progressRecordAlternates.slice(start),
      ...progressRecordAlternates.slice(0, start),
    ];
    return [recordArtwork, ...alternates].filter((artwork) => {
      if (usedHeroes.has(artwork.hero) || usedSources.has(artwork.source))
        return false;
      usedHeroes.add(artwork.hero);
      usedSources.add(artwork.source);
      return true;
    });
  }, [headerArtwork, recordArtwork]);
  const { accountId, status } = useAuth();
  const [period, setPeriod] = useState<ProgressPeriod>('week');
  const [offset, setOffset] = useState(0);
  const [showAllBests, setShowAllBests] = useState(false);
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [result, setResult] = useState<ProgressLoad | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const todayKey = dateKey(new Date());
  const range = useMemo(
    () => progressRange(period, offset, new Date(`${todayKey}T12:00:00`)),
    [period, offset, todayKey],
  );
  useFocusEffect(
    useCallback(() => {
      if (!accountId) return;
      let active = true;
      setLoading(true);
      setResult(null);
      setError(null);
      void loadProgress(accountId, range, status === 'offline')
        .then((next) => {
          if (active) setResult(next);
        })
        .catch((error: unknown) => {
          if (active)
            setError(
              error instanceof Error
                ? error.message
                : 'Could not load progress.',
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
      // The date key identifies the selected week.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId, status, range.cacheKey]),
  );
  const data = result?.summary;
  const bestLimit = period === 'week' ? 3 : 5;
  const visibleBests = data?.bests.slice(0, bestLimit) ?? [];
  const visibleSessions = data?.recent.slice(0, 4) ?? [];
  const resetOverview = () => {
    setShowAllBests(false);
    setShowAllSessions(false);
  };
  const currentPeriodButton =
    period !== 'all' && offset !== 0 ? (
      <Pressable
        style={styles.currentPeriod}
        onPress={() => {
          setOffset(0);
          resetOverview();
        }}
        accessibilityRole="button"
      >
        <ElectricFrame maskCorners={false} />
        <Text style={styles.currentPeriodText}>
          {period === 'week' ? 'This week' : 'This month'}
        </Text>
      </Pressable>
    ) : null;
  const renderBest = (best: ExerciseBestRow, index: number) => (
    <Pressable
      key={best.exerciseId}
      style={styles.sessionRow}
      onPress={() =>
        router.push({
          pathname: '/(tabs)/progress/exercise/[id]',
          params: { id: best.exerciseId },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={'Open ' + best.name}
    >
      {recordArtworks[index] ? (
        <CardArtwork artwork={recordArtworks[index]} placement="record" />
      ) : (
        <View pointerEvents="none" style={styles.recordPattern}>
          <View style={styles.recordPatternStripe} />
          <View style={styles.recordPatternStripeSecond} />
        </View>
      )}
      <ElectricFrame />
      <View style={styles.sessionText}>
        <Text style={styles.sessionName}>{best.name}</Text>
        <Text style={styles.sessionDate}>
          {formatSessionDate(best.performedAt)}
        </Text>
      </View>
      <Text style={styles.bestValue}>
        {best.weightKg} kg × {best.reps} reps
      </Text>
      <ChevronRight color={colors.accent} size={20} />
    </Pressable>
  );
  const renderSession = (item: ProgressSummary['recent'][number]) => (
    <Pressable
      key={item.session.id}
      style={styles.sessionRow}
      onPress={() =>
        router.push({
          pathname: '/session/[id]',
          params: {
            id: item.session.planned_workout_id,
            date: item.plannedDate,
          },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={'Open ' + item.name + ' session'}
    >
      <ElectricFrame />
      <View style={styles.sessionText}>
        <Text style={styles.sessionName}>{item.name}</Text>
        <Text style={styles.sessionDate}>
          {formatSessionDate(
            item.session.finished_at ?? item.session.started_at,
          )}{' '}
          · {item.session.status}
        </Text>
      </View>
      <Text style={styles.sessionMeta}>{item.setCount} sets</Text>
      <ChevronRight color={colors.textPrimary} size={20} />
    </Pressable>
  );
  return (
    <ScreenFrame
      artwork={headerArtwork}
      eyebrow="YOUR PROGRESS"
      title="Progress"
      subtitle="See the work you have logged."
    >
      <View style={styles.filters}>
        {(['week', 'month', 'all'] as const).map((item) => (
          <Pressable
            key={item}
            style={styles.filter}
            onPress={() => {
              setPeriod(item);
              setOffset(0);
              resetOverview();
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: period === item }}
          >
            <ChamferedFill tone={period === item ? 'accent' : 'surface'} />
            <Text
              style={[
                styles.filterText,
                period === item && styles.filterTextActive,
              ]}
            >
              {item === 'all' ? 'All Time' : item === 'week' ? 'Week' : 'Month'}
            </Text>
          </Pressable>
        ))}
        {desktop && currentPeriodButton ? (
          <View style={styles.currentPeriodDesktop}>{currentPeriodButton}</View>
        ) : null}
      </View>
      <View style={styles.weekRow}>
        <Pressable
          style={styles.arrow}
          onPress={() => {
            setOffset((value) => value - 1);
            resetOverview();
          }}
          disabled={period === 'all'}
          accessibilityRole="button"
          accessibilityLabel={'Previous ' + period}
        >
          <ElectricFrame maskCorners={false} />
          <ChevronLeft color={colors.textPrimary} />
        </Pressable>
        <View style={styles.periodCenter}>
          <Text style={styles.weekTitle}>{range.label}</Text>
          {!desktop ? currentPeriodButton : null}
        </View>
        <Pressable
          style={styles.arrow}
          onPress={() => {
            setOffset((value) => value + 1);
            resetOverview();
          }}
          disabled={period === 'all'}
          accessibilityRole="button"
          accessibilityLabel={'Next ' + period}
        >
          <ElectricFrame maskCorners={false} />
          <ChevronRight color={colors.textPrimary} />
        </Pressable>
      </View>
      {result?.error ? <Text style={styles.notice}>{result.error}</Text> : null}
      {error ? <Text style={styles.notice}>{error}</Text> : null}
      {result?.isCached ? (
        <Text style={styles.notice}>Showing saved data.</Text>
      ) : null}
      {loading && !data ? (
        <ThunderbellLoader style={styles.loadingMark} />
      ) : null}
      <View style={styles.grid}>
        <View style={[styles.metric, desktop && styles.desktopMetric]}>
          <ElectricFrame />
          <Dumbbell color={colors.accent} size={25} />
          <Text style={styles.value}>
            <AnimatedNumber value={data?.completedCount} />
          </Text>
          <Text style={styles.label}>Completed sessions</Text>
        </View>
        <View style={[styles.metric, desktop && styles.desktopMetric]}>
          <ElectricFrame />
          <Clock3 color={colors.accent} size={25} />
          <Text style={styles.value}>
            <AnimatedNumber value={data?.activeMinutes} suffix=" min" />
          </Text>
          <Text style={styles.label}>Active time</Text>
        </View>
        <View style={[styles.metric, desktop && styles.desktopMetric]}>
          <ElectricFrame />
          <ListChecks color={colors.accent} size={25} />
          <Text style={styles.value}>
            <AnimatedNumber value={data?.totalExercises} />
          </Text>
          <Text style={styles.label}>Total exercises</Text>
        </View>
        <View style={[styles.metric, desktop && styles.desktopMetric]}>
          <ElectricFrame />
          <Layers3 color={colors.accent} size={25} />
          <Text style={styles.value}>
            <AnimatedNumber value={data?.loggedSets} />
          </Text>
          <Text style={styles.label}>Logged sets</Text>
        </View>
      </View>
      <View style={desktop && styles.desktopLists}>
        <View style={desktop && styles.desktopListColumn}>
          <View style={styles.sectionHeading}>
            <Trophy color={colors.accent} size={24} />
            <Text style={styles.sectionTitle}>
              {period === 'all' ? 'Best lifts' : 'New records'}
            </Text>
          </View>
          {visibleBests.length ? (
            visibleBests.map(renderBest)
          ) : (
            <View style={styles.empty}>
              <ChamferedSurface />
              <Text style={styles.emptyText}>
                {period === 'all'
                  ? 'No best lifts logged yet.'
                  : 'No new weight records in this period.'}
              </Text>
            </View>
          )}
          <MotionCollapse visible={showAllBests}>
            {data?.bests
              .slice(bestLimit)
              .map((best, index) => renderBest(best, bestLimit + index))}
          </MotionCollapse>
          {data && data.bests.length > bestLimit ? (
            <Pressable
              style={styles.moreButton}
              onPress={() => setShowAllBests((value) => !value)}
              accessibilityRole="button"
              accessibilityState={{ expanded: showAllBests }}
            >
              <Text style={styles.moreText}>
                {showAllBests
                  ? 'Show fewer records'
                  : period === 'all'
                    ? 'View all best lifts'
                    : 'View all new records'}
              </Text>
              <RotatingChevron
                expanded={showAllBests}
                color={colors.accent}
                size={18}
              />
            </Pressable>
          ) : null}
        </View>
        <View style={desktop && styles.desktopListColumn}>
          <Text style={[styles.sectionTitle, styles.sessionsHeading]}>
            Recent sessions
          </Text>
          {visibleSessions.length ? (
            visibleSessions.map(renderSession)
          ) : (
            <View style={styles.empty}>
              <ChamferedSurface />
              <Text style={styles.emptyText}>
                No finished sessions in this period.
              </Text>
            </View>
          )}
          <MotionCollapse visible={showAllSessions}>
            {data?.recent.slice(4).map(renderSession)}
          </MotionCollapse>
          {data && data.recent.length > 4 ? (
            <Pressable
              style={styles.moreButton}
              onPress={() => setShowAllSessions((value) => !value)}
              accessibilityRole="button"
              accessibilityState={{ expanded: showAllSessions }}
            >
              <Text style={styles.moreText}>
                {showAllSessions ? 'Show fewer sessions' : 'View all sessions'}
              </Text>
              <RotatingChevron
                expanded={showAllSessions}
                color={colors.accent}
                size={18}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  desktopMetric: { width: '23%', flex: 1, minWidth: 0 },
  desktopLists: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xl,
  },
  desktopListColumn: { flex: 1, minWidth: 0 },
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  filter: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
  },
  filterTextActive: { color: colors.textOnAccent },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  bestValue: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
    textShadowColor: colors.background,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  currentPeriodDesktop: { marginLeft: 'auto' },
  periodCenter: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  currentPeriod: {
    minHeight: sizing.touchTarget,
    paddingHorizontal: spacing.md,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  currentPeriodText: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
  },
  arrow: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 20,
  },
  notice: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    marginBottom: spacing.md,
  },
  loadingMark: { transform: [{ translateY: -spacing.xl }] },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  metric: {
    position: 'relative',
    width: '47%',
    minHeight: 136,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  value: {
    marginTop: spacing.sm,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 25,
  },
  label: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 22,
  },
  sessionsHeading: { marginBottom: spacing.md },
  moreButton: {
    alignSelf: 'flex-start',
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  moreText: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
  },
  recordPattern: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  recordPatternStripe: {
    position: 'absolute',
    right: '16%',
    top: -60,
    width: 36,
    height: 240,
    backgroundColor: colors.surface,
    transform: [{ rotate: '28deg' }],
  },
  recordPatternStripeSecond: {
    position: 'absolute',
    right: '4%',
    top: -60,
    width: 18,
    height: 240,
    backgroundColor: colors.border,
    transform: [{ rotate: '28deg' }],
  },
  sessionRow: {
    position: 'relative',
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  sessionText: { flex: 1 },
  sessionName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  sessionDate: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  sessionMeta: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  empty: {
    padding: spacing.lg,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
  },
});
