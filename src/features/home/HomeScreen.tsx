import {
  AnimatedNumber,
  AnimatedProgressFill,
} from '../../components/AnimatedProgress';
import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Dumbbell,
  Layers3,
  ListChecks,
  Target,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ArtworkFilterImage } from '../artwork/ArtworkFilterImage';
import { CardArtwork } from '../artwork/ArtworkLayers';
import { useIronManArtworkSize } from '../artwork/useIronManArtworkSize';
import { usePageArtwork } from '../artwork/useArtwork';

import { AccountButton } from '../../components/AccountButton';
import { ApexBrand } from '../../components/ApexBrand';
import {
  ChamferedFill,
  chamferedForeground,
} from '../../components/ChamferedFill';
import { ElectricAtmosphere } from '../../components/ElectricAtmosphere';
import { ElectricFrame } from '../../components/ElectricFrame';
import { useAuth } from '../auth/AuthProvider';
import { loadHome, type HomeLoadResult } from '../../services/homeRepository';
import { colors, radii, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import {
  addDays,
  dateKey,
  formatDay,
  formatSessionDate,
  formatWeekRange,
  greetingFor,
  startOfWeek,
} from './dates';

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return hours > 0 ? `${hours}h ${remaining}m` : `${minutes}m`;
}

function Metric({
  icon: Icon,
  value,
  label,
  format,
}: {
  icon: typeof Dumbbell;
  value: number | undefined;
  label: string;
  format?: (value: number) => string;
}) {
  return (
    <View style={styles.metric}>
      <Icon size={22} color={colors.accent} />
      <Text style={styles.metricValue}>
        <AnimatedNumber value={value} format={format} />
      </Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export function HomeScreen() {
  const router = useRouter();
  const desktop = useDesktopLayout();
  const ironManSize = useIronManArtworkSize();
  const { homeHero: homeArtwork, homeWorkout: workoutArtwork } =
    usePageArtwork('home');
  const { accountId, status } = useAuth();
  const [weekOffset, setWeekOffset] = useState(0);
  const [result, setResult] = useState<HomeLoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [focusedDayKey, setFocusedDayKey] = useState<string | null>(null);

  const today = new Date();
  const todayKey = dateKey(today);
  const weekStart = startOfWeek(
    addDays(new Date(`${todayKey}T12:00:00`), weekOffset * 7),
  );
  const weekKey = dateKey(weekStart);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    // The week key changes whenever the week changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weekKey],
  );

  useFocusEffect(
    useCallback(() => {
      if (!accountId) return;
      let active = true;
      setLoading(true);
      setResult(null);
      void loadHome(accountId, weekStart, status === 'offline')
        .then((next) => {
          if (active) setResult(next);
        })
        .catch((error: unknown) => {
          if (active) {
            setResult({
              snapshot: null,
              isCached: false,
              error:
                error instanceof Error ? error.message : 'Could not load Home.',
            });
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
      // weekKey identifies the selected calendar week.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId, status, weekKey]),
  );

  async function refresh() {
    if (!accountId) return;
    setRefreshing(true);
    try {
      setResult(await loadHome(accountId, weekStart, status === 'offline'));
    } finally {
      setRefreshing(false);
    }
  }

  const data = result?.snapshot;
  const todayPlans = data?.plans.filter(
    (plan) => plan.planned_date === todayKey && plan.status !== 'skipped',
  );
  const visiblePlans =
    weekOffset === 0
      ? todayPlans
      : data?.plans.filter((plan) => plan.status !== 'skipped');
  const selectedPlans = data?.plans.filter(
    (plan) => plan.planned_date === (selectedDay ? dateKey(selectedDay) : ''),
  );
  const goal = data?.weeklyGoal ?? null;
  const completed = data?.completedCount ?? 0;
  const progress = goal === null ? 0 : Math.min(100, (completed / goal) * 100);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          desktop && styles.desktopContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.accent}
          />
        }
      >
        <ElectricAtmosphere />
        <View style={[styles.heroArea, desktop && styles.desktopHeroArea]}>
          {desktop && (
            <>
              <ArtworkFilterImage
                source={homeArtwork.source}
                style={[
                  styles.desktopHeroImage,
                  homeArtwork.hero === 'iron-man' && ironManSize,
                ]}
                resizeMode="contain"
                filters={homeArtwork.filters}
              />
              <Svg style={styles.desktopHeroFade} width="100%" height="100%">
                <Defs>
                  <LinearGradient
                    id="desktopHomeHeroFade"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <Stop
                      offset="0"
                      stopColor={colors.background}
                      stopOpacity="0"
                    />
                    <Stop
                      offset="1"
                      stopColor={colors.background}
                      stopOpacity="1"
                    />
                  </LinearGradient>
                </Defs>
                <Rect
                  width="100%"
                  height="100%"
                  fill="url(#desktopHomeHeroFade)"
                />
              </Svg>
            </>
          )}
          <AccountButton />
          {!desktop && <ApexBrand />}
          <View style={!desktop && styles.mobileGreetingArea}>
            {!desktop && (
              <View
                pointerEvents="none"
                style={[
                  styles.mobileHeroArtwork,
                  homeArtwork.hero === 'iron-man' && ironManSize,
                ]}
              >
                <ArtworkFilterImage
                  source={homeArtwork.source}
                  style={styles.mobileHeroImage}
                  resizeMode="contain"
                  filters={homeArtwork.filters}
                />
                <Svg style={styles.mobileHeroFade} width="100%" height="100%">
                  <Defs>
                    <LinearGradient
                      id="homeHeroFade"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <Stop
                        offset="0"
                        stopColor={colors.background}
                        stopOpacity="0"
                      />
                      <Stop
                        offset="1"
                        stopColor={colors.background}
                        stopOpacity="1"
                      />
                    </LinearGradient>
                  </Defs>
                  <Rect width="100%" height="100%" fill="url(#homeHeroFade)" />
                </Svg>
              </View>
            )}
            <Text
              style={[
                styles.greeting,
                desktop ? styles.desktopGreeting : styles.mobileGreeting,
              ]}
            >
              Good{' '}
              <Text style={styles.greetingAccent}>{greetingFor(today)},</Text>
              {'\n'}Spencer.
            </Text>
          </View>
          <Text
            style={[
              styles.subGreeting,
              desktop ? styles.desktopGreeting : styles.mobileSubGreeting,
            ]}
          >
            Here’s your week at a glance.
          </Text>
        </View>

        {status === 'offline' || result?.isCached ? (
          <View style={styles.notice}>
            <ElectricFrame />
            <Text style={styles.noticeText}>
              Showing saved data. Pull to refresh when online.
            </Text>
          </View>
        ) : null}
        {result?.error ? (
          <View style={styles.notice}>
            <ElectricFrame />
            <Text style={styles.noticeText}>{result.error}</Text>
          </View>
        ) : null}

        <View style={desktop && styles.desktopWeekSection}>
          <View style={styles.weekHeading}>
            <Pressable
              onPress={() => setWeekOffset((current) => current - 1)}
              style={styles.weekArrow}
              accessibilityRole="button"
              accessibilityLabel="Previous week"
            >
              <ElectricFrame maskCorners={false} />
              <ChevronLeft size={25} color={colors.textPrimary} />
            </Pressable>
            <View style={styles.weekTitleBlock}>
              <Text style={styles.weekTitle}>{formatWeekRange(weekStart)}</Text>
              <Text style={styles.weekSubtitle}>{weekStart.getFullYear()}</Text>
            </View>
            <Pressable
              onPress={() => setWeekOffset((current) => current + 1)}
              style={styles.weekArrow}
              accessibilityRole="button"
              accessibilityLabel="Next week"
            >
              <ElectricFrame maskCorners={false} />
              <ChevronRight size={25} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.weekStrip,
              desktop && styles.desktopWeekStrip,
            ]}
          >
            {weekDays.map((day) => {
              const key = dateKey(day);
              const dayPlans =
                data?.plans.filter((plan) => plan.planned_date === key) ?? [];
              const isToday = key === todayKey;
              const hasCompleted = dayPlans.some(
                (plan) => data?.sessionStatusByPlan?.[plan.id] === 'completed',
              );
              const hasPlanned = dayPlans.some((plan) =>
                ['planned', 'in_progress', 'partial'].includes(
                  data?.sessionStatusByPlan?.[plan.id] ?? plan.status,
                ),
              );
              return (
                <Pressable
                  key={key}
                  style={[
                    styles.dayCard,
                    desktop && styles.desktopDayCard,
                    isToday && styles.dayCardToday,
                  ]}
                  onPress={() => setSelectedDay(day)}
                  onFocus={() => setFocusedDayKey(key)}
                  onBlur={() => setFocusedDayKey(null)}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatDay(day)}, ${dayPlans.length} workouts`}
                >
                  {isToday ? (
                    <ChamferedFill focused={focusedDayKey === key} />
                  ) : (
                    <ElectricFrame />
                  )}
                  <Text
                    style={[styles.dayName, isToday && styles.dayTextToday]}
                  >
                    {new Intl.DateTimeFormat('en-AU', {
                      weekday: 'short',
                    }).format(day)}
                  </Text>
                  <Text
                    style={[styles.dayNumber, isToday && styles.dayTextToday]}
                  >
                    {day.getDate()}
                  </Text>
                  {hasCompleted ? (
                    <View style={styles.completedDot}>
                      <Check
                        size={15}
                        color={colors.textOnAccent}
                        strokeWidth={3}
                      />
                    </View>
                  ) : hasPlanned ? (
                    <View style={isToday ? chamferedForeground : undefined}>
                      <Dumbbell
                        size={20}
                        color={isToday ? colors.textOnAccent : colors.accent}
                      />
                    </View>
                  ) : (
                    <View style={isToday ? chamferedForeground : undefined}>
                      <Circle
                        size={17}
                        color={isToday ? colors.textOnAccent : colors.textMuted}
                      />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={desktop && styles.desktopSummaryRow}>
          <View
            style={[styles.todayCard, desktop && styles.desktopSummaryCard]}
          >
            <CardArtwork artwork={workoutArtwork} placement="workout" />
            <ElectricFrame variant="feature" />
            <View style={styles.todayContent}>
              <Text style={styles.eyebrow}>
                {weekOffset === 0 ? 'TODAY’S WORKOUT' : 'THIS WEEK’S WORKOUTS'}
              </Text>
              <Text style={styles.todayTitle}>
                {visiblePlans?.length
                  ? visiblePlans.length === 1
                    ? visiblePlans[0].name_snapshot
                    : `${visiblePlans.length} workouts planned`
                  : 'No workout planned'}
              </Text>
              <Text
                style={[
                  styles.todayDetail,
                  !visiblePlans?.length && styles.todayDetailEmpty,
                ]}
              >
                {visiblePlans?.length === 1
                  ? `${data?.exerciseCountByPlan[visiblePlans[0].id] ?? 0} exercises`
                  : visiblePlans?.length
                    ? visiblePlans.map((plan) => plan.name_snapshot).join(' • ')
                    : 'No workouts scheduled for this period.'}
              </Text>
              <Pressable
                style={styles.primaryButton}
                onPress={() => {
                  if (
                    visiblePlans?.length === 1 &&
                    ['planned', 'in_progress'].includes(visiblePlans[0].status)
                  )
                    router.push({
                      pathname: '/session/[id]',
                      params: {
                        id: visiblePlans[0].id,
                        date: visiblePlans[0].planned_date,
                      },
                    });
                  else if (
                    weekOffset === 0 &&
                    visiblePlans &&
                    visiblePlans.length > 1
                  )
                    setSelectedDay(today);
                  else router.push('/(tabs)/plan');
                }}
                accessibilityRole="button"
                accessibilityLabel={
                  visiblePlans?.length === 1
                    ? 'Open workout session'
                    : 'Open workout plan'
                }
                electricFlash
                electricTone="inverse"
              >
                <ChamferedFill tone="accent" />
                <View style={styles.primaryButtonIcon}>
                  <CalendarDays size={23} color={colors.textOnAccent} />
                </View>
                <Text style={styles.primaryButtonText}>
                  {visiblePlans?.length === 1 &&
                  ['planned', 'in_progress'].includes(visiblePlans[0].status)
                    ? visiblePlans[0].status === 'in_progress'
                      ? 'Resume Session'
                      : 'Start Session'
                    : visiblePlans?.length
                      ? 'View Workouts'
                      : 'Open Plan'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.goalCard, desktop && styles.desktopSummaryCard]}>
            <ElectricFrame variant="feature" />
            <View style={styles.sectionHeading}>
              <View style={styles.sectionHeadingLeft}>
                <Target size={27} color={colors.accent} />
                <Text style={styles.sectionTitle}>Weekly Goal</Text>
              </View>
              <Text style={styles.goalCount}>
                {goal === null ? (
                  'Set a goal in Plan'
                ) : (
                  <>
                    <Text style={styles.accentText}>
                      <AnimatedNumber value={completed} />
                    </Text>{' '}
                    / {goal}
                  </>
                )}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <AnimatedProgressFill
                style={styles.progressFill}
                progress={progress}
              />
            </View>
            <View style={styles.metricsRow}>
              <Metric
                icon={Dumbbell}
                value={data?.completedCount}
                label="Completed sessions"
              />
              <Metric
                icon={Clock3}
                value={data?.activeMinutes}
                format={formatDuration}
                label="Active time"
              />
              <Metric
                icon={ListChecks}
                value={data?.totalExercises}
                label="Total exercises"
              />
              <Metric
                icon={Layers3}
                value={data?.loggedSets}
                label="Logged sets"
              />
            </View>
          </View>
        </View>

        <View style={styles.recentCard}>
          <ElectricFrame variant="feature" />
          <View style={styles.sectionHeading}>
            <View style={styles.sectionHeadingLeft}>
              <Clock3 size={27} color={colors.accent} />
              <Text style={styles.sectionTitle}>Recent Sessions</Text>
            </View>
          </View>
          {loading && !data ? (
            <ThunderbellLoader style={styles.loader} />
          ) : data?.recent.length ? (
            data.recent.map((item) => (
              <Pressable
                key={item.session.id}
                style={styles.recentRow}
                onPress={() =>
                  router.push({
                    pathname: '/session/[id]',
                    params: {
                      id: item.session.planned_workout_id,
                      date:
                        item.plannedDate ??
                        item.session.started_at.slice(0, 10),
                    },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name} session`}
              >
                <ElectricFrame cutoutColor={colors.surface} />
                <View
                  style={[
                    styles.recentStatus,
                    item.session.status === 'partial' &&
                      styles.recentStatusPartial,
                  ]}
                >
                  {item.session.status === 'completed' ? (
                    <Check size={18} color={colors.textOnAccent} />
                  ) : (
                    <Circle size={18} color={colors.textOnAccent} />
                  )}
                </View>
                <View style={styles.recentMain}>
                  <Text style={styles.recentName}>{item.name}</Text>
                  <Text style={styles.recentDate}>
                    {formatSessionDate(
                      item.session.finished_at ?? item.session.started_at,
                    )}
                  </Text>
                </View>
                <Text style={styles.recentMeta}>
                  {item.setCount} sets · {formatDuration(item.durationMinutes)}
                </Text>
              </Pressable>
            ))
          ) : (
            <Text style={styles.emptyText}>
              Your finished workouts will appear here.
            </Text>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={selectedDay !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedDay(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalPanel}>
            <ElectricFrame
              variant="feature"
              cutoutColor={colors.modalBackdrop}
            />
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>
                {selectedDay ? formatDay(selectedDay) : ''}
              </Text>
              <Pressable
                onPress={() => setSelectedDay(null)}
                style={styles.modalClose}
                accessibilityRole="button"
                accessibilityLabel="Close day workouts"
              >
                <X size={22} color={colors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView style={styles.modalList}>
              {selectedPlans?.length ? (
                selectedPlans.map((plan) => (
                  <Pressable
                    key={plan.id}
                    style={styles.modalWorkout}
                    onPress={() => {
                      setSelectedDay(null);
                      if (plan.status !== 'skipped')
                        router.push({
                          pathname: '/session/[id]',
                          params: { id: plan.id, date: plan.planned_date },
                        });
                      else router.push('/(tabs)/plan');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${plan.name_snapshot}`}
                  >
                    <ElectricFrame cutoutColor={colors.surface} />
                    <Dumbbell size={20} color={colors.accent} />
                    <View style={styles.modalWorkoutText}>
                      <Text style={styles.modalWorkoutName}>
                        {plan.name_snapshot}
                      </Text>
                      <Text style={styles.modalWorkoutStatus}>
                        {(
                          data?.sessionStatusByPlan?.[plan.id] ?? plan.status
                        ).replace('_', ' ')}
                      </Text>
                    </View>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  No workouts scheduled for this day.
                </Text>
              )}
            </ScrollView>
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  desktopContent: {
    width: '100%',
    maxWidth: 1220,
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
  },
  desktopHeroImage: {
    position: 'absolute',
    right: -spacing.lg,
    top: -spacing.lg,
    width: 550,
    height: 408,
  },
  desktopHeroFade: {
    position: 'absolute',
    right: -spacing.lg,
    bottom: 0,
    width: 550,
    height: 110,
  },
  desktopGreeting: { maxWidth: '58%' },
  mobileGreetingArea: { minHeight: 210, paddingTop: spacing.xxl },
  mobileGreeting: { maxWidth: '65%', marginLeft: spacing.sm },
  mobileHeroArtwork: {
    position: 'absolute',
    right: -(spacing.xxl + spacing.xl + spacing.lg),
    bottom: -spacing.sm,
    width: '80%',
    height: 225,
  },
  mobileHeroImage: { width: '100%', height: '100%', opacity: 0.9 },
  mobileHeroFade: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: '100%',
    height: 140,
  },
  desktopHeroArea: {
    minHeight: 250,
    paddingTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  desktopWeekSection: { maxWidth: 640, marginBottom: spacing.lg },
  desktopWeekStrip: { width: 620 },
  desktopDayCard: { flex: 1, width: 'auto', minHeight: 105 },
  desktopSummaryRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'stretch',
  },
  desktopSummaryCard: { flex: 1, minWidth: 0, marginBottom: spacing.lg },
  heroArea: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    overflow: 'hidden',
  },
  greeting: {
    marginTop: spacing.lg,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.greeting,
    lineHeight: 40,
  },
  greetingAccent: { color: colors.accent },
  mobileSubGreeting: { textAlign: 'center' },
  subGreeting: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: 18,
    marginTop: spacing.sm,
  },
  notice: {
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  noticeText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
  },
  weekHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  weekArrow: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTitleBlock: { alignItems: 'center', gap: spacing.xs },
  weekTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 20,
  },
  weekSubtitle: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  weekStrip: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  dayCard: {
    width: 48,
    minHeight: 96,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: spacing.xs,
  },
  dayCardToday: { backgroundColor: colors.background, outlineWidth: 0 },
  dayName: {
    color: colors.textPrimary,
    fontFamily: typography.family.regular,
    fontSize: 11,
  },
  dayNumber: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 17,
  },
  dayTextToday: { color: colors.textOnAccent },
  completedDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  todayCard: {
    minHeight: 218,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  todayContent: { padding: spacing.xl },
  eyebrow: {
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
    letterSpacing: 2,
  },
  todayTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.hero,
    marginTop: spacing.xs,
  },
  todayDetail: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    marginBottom: spacing.lg,
  },
  todayDetailEmpty: { marginTop: spacing.xl },
  primaryButton: {
    minHeight: 56,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonIcon: {
    position: 'absolute',
    left: spacing.lg,
    alignSelf: 'center',
    zIndex: 1,
  },
  primaryButtonText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: 20,
    textAlign: 'center',
  },
  goalCard: {
    position: 'relative',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sectionHeadingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 21,
  },
  goalCount: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  accentText: { color: colors.accent },
  progressTrack: {
    height: 11,
    backgroundColor: colors.border,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: radii.sm,
  },
  metricsRow: { flexDirection: 'row', marginTop: spacing.lg },
  metric: { flex: 1, alignItems: 'center', gap: spacing.xs },
  metricValue: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 16,
    textAlign: 'center',
  },
  metricLabel: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: 10,
    textAlign: 'center',
  },
  recentCard: {
    position: 'relative',
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  recentRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  recentStatus: {
    width: 30,
    height: 30,
    backgroundColor: colors.success,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentStatusPartial: { backgroundColor: colors.warning },
  recentMain: { flex: 1 },
  recentName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  recentDate: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
  },
  recentMeta: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: 11,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
  },
  loader: { marginVertical: spacing.xl },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalPanel: {
    maxHeight: '75%',
    backgroundColor: colors.surface,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  modalList: { flexGrow: 0 },
  modalHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.title,
  },
  modalClose: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalWorkout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  modalWorkoutText: { flex: 1 },
  modalWorkoutName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  modalWorkoutStatus: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
    textTransform: 'capitalize',
  },
});
