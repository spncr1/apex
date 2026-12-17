import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronRight, Dumbbell, Plus, Search, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenFrame } from '../../components/ScreenFrame';
import { ChamferedFill } from '../../components/ChamferedFill';
import { ElectricFrame } from '../../components/ElectricFrame';
import { ChamferedSurface } from '../../components/ChamferedSurface';
import { ChamferedTextInput } from '../../components/ChamferedTextInput';
import { usePageArtwork } from '../artwork/useArtwork';
import { getCachedRead, saveCachedRead } from '../sessions/sessionStore';
import { supabase } from '../../services/supabase';
import { colors, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import type { ExerciseRow, MuscleGroupRow } from '../../types/database';
import { useAuth } from '../auth/AuthProvider';

interface CatalogSnapshot {
  groups: MuscleGroupRow[];
  exercises: ExerciseRow[];
}

export function ExercisesScreen() {
  const router = useRouter();
  const desktop = useDesktopLayout();
  const { exercisesHeader: headerArtwork } = usePageArtwork('exercises');
  const { accountId, status } = useAuth();
  const [catalog, setCatalog] = useState<CatalogSnapshot | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addGroup, setAddGroup] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!accountId) return;
      let active = true;
      setLoading(true);
      const load = async () => {
        const cached = await getCachedRead<CatalogSnapshot>(
          accountId,
          'catalog',
        ).catch(() => null);
        if (active && cached)
          setCatalog({
            groups: cached.groups.filter(
              (group) => group.owner_id === accountId,
            ),
            exercises: cached.exercises.filter(
              (exercise) => exercise.owner_id === accountId,
            ),
          });
        if (status === 'offline' || !supabase) return;
        const [groupsResult, exercisesResult] = await Promise.all([
          supabase
            .from('muscle_groups')
            .select('*')
            .eq('owner_id', accountId)
            .order('name'),
          supabase
            .from('exercises')
            .select('*')
            .eq('owner_id', accountId)
            .order('name'),
        ]);
        if (groupsResult.error || exercisesResult.error) {
          throw new Error(
            groupsResult.error?.message ?? exercisesResult.error?.message,
          );
        }
        const next = {
          groups: ((groupsResult.data ?? []) as MuscleGroupRow[]).sort((a, b) =>
            a.name.localeCompare(b.name),
          ),
          exercises: (exercisesResult.data ?? []) as ExerciseRow[],
        };
        if (active) setCatalog(next);
        await saveCachedRead(accountId, 'catalog', next).catch(() => {
          if (active) setError('Offline copy could not be saved.');
        });
      };
      void load()
        .catch((issue: unknown) => {
          if (active)
            setError(
              issue instanceof Error
                ? issue.message
                : 'Could not load exercises.',
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [accountId, status]),
  );

  const query = search.trim().toLocaleLowerCase();
  async function saveEntry() {
    const cleaned = name.trim();
    if (!cleaned || !accountId || !supabase || saving) return;
    setSaving(true);
    setError(null);
    try {
      const { data, error: insertError } = await supabase
        .from('muscle_groups')
        .insert({ owner_id: accountId, name: cleaned })
        .select('*')
        .single();
      if (insertError) throw insertError;
      const next = {
        groups: [...(catalog?.groups ?? []), data as MuscleGroupRow].sort(
          (a, b) => a.name.localeCompare(b.name),
        ),
        exercises: catalog?.exercises ?? [],
      };
      setCatalog(next);
      await Promise.all([
        saveCachedRead(accountId, 'catalog', next),
        saveCachedRead(accountId, `group:${data.id}`, {
          group: data,
          subdivisions: [],
          exercises: [],
          notes: '',
        }),
      ]).catch(() => {
        setError(
          'Group saved online, but its offline copy could not be saved.',
        );
      });
      setAddGroup(false);
      setName('');
    } catch (issue) {
      setError(
        issue instanceof Error ? issue.message : 'Could not save entry.',
      );
    } finally {
      setSaving(false);
    }
  }

  function closeModal() {
    setAddGroup(false);
    setName('');
  }

  const groups = (catalog?.groups ?? []).filter((group) => {
    if (!query) return true;
    return (
      group.name.toLocaleLowerCase().includes(query) ||
      catalog?.exercises.some(
        (exercise) =>
          exercise.muscle_group_id === group.id &&
          exercise.name.toLocaleLowerCase().includes(query),
      )
    );
  });
  return (
    <ScreenFrame
      artwork={headerArtwork}
      eyebrow="EXERCISES"
      title="Muscle Groups"
      subtitle="Browse muscle groups and their exercises."
    >
      <View style={styles.searchActions}>
        <View style={styles.searchBox}>
          <ChamferedSurface fill={colors.surface} />
          <Search
            size={21}
            color={colors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search muscle groups or exercises"
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            accessibilityLabel="Search muscle groups or exercises"
          />
        </View>
        <Pressable
          disabled={status === 'offline'}
          style={[
            styles.addGroupButton,
            status === 'offline' && styles.disabled,
          ]}
          onPress={() => {
            setName('');
            setAddGroup(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Add muscle group"
        >
          <ChamferedFill tone="accent" />
          <Plus
            size={21}
            color={colors.textOnAccent}
            style={styles.searchIcon}
          />
          <Text style={styles.addGroupText}>Add Group</Text>
        </Pressable>
      </View>
      {status === 'offline' ? (
        <Text style={styles.notice}>Showing saved exercises.</Text>
      ) : null}
      {error ? <Text style={styles.notice}>{error}</Text> : null}
      {loading && !catalog ? <ThunderbellLoader /> : null}
      {!loading && !groups.length ? (
        <View style={styles.empty}>
          <ChamferedSurface />
          <Text style={styles.emptyText}>
            {query ? 'No matching muscle groups.' : 'No muscle groups yet.'}
          </Text>
        </View>
      ) : null}
      <View style={desktop && styles.desktopGroupGrid}>
        {groups.map((group) => {
          const exercises =
            catalog?.exercises.filter(
              (exercise) => exercise.muscle_group_id === group.id,
            ) ?? [];
          return (
            <Pressable
              key={group.id}
              style={({ hovered }) => [
                styles.groupCard,
                desktop && styles.desktopGroupCard,
                hovered && desktop && styles.desktopGroupHovered,
              ]}
              onPress={() => router.push(`/(tabs)/exercises/${group.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${group.name} muscle group`}
              electricFlash
            >
              <ElectricFrame />
              <Dumbbell size={25} color={colors.accent} />
              <Text
                style={[styles.groupName, desktop && styles.desktopGroupName]}
              >
                {group.name}
              </Text>
              <Text style={styles.groupCount}>
                {exercises.length} exercises
              </Text>
              <ChevronRight size={21} color={colors.textPrimary} />
            </Pressable>
          );
        })}
      </View>
      <Modal
        visible={addGroup}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalPanel}>
            <ElectricFrame
              variant="feature"
              cutoutColor={colors.modalBackdrop}
            />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Muscle Group</Text>
              <Pressable
                style={styles.closeButton}
                onPress={closeModal}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X color={colors.textPrimary} />
              </Pressable>
            </View>
            <ChamferedTextInput
              value={name}
              onChangeText={setName}
              placeholder="Group name"
              placeholderTextColor={colors.textMuted}
              style={styles.nameInput}
              frameStyle={styles.nameInputFrame}
              fill={colors.background}
              accessibilityLabel="Group name"
              autoFocus
            />
            {error ? <Text style={styles.notice}>{error}</Text> : null}
            <Pressable
              style={[
                styles.saveButton,
                (!name.trim() || saving) && styles.disabled,
              ]}
              onPress={() => void saveEntry()}
              disabled={!name.trim() || saving}
              accessibilityRole="button"
              accessibilityLabel="Save entry"
            >
              <ChamferedFill tone="accent" />
              {saving ? (
                <ThunderbellLoader
                  compact
                  color={colors.textOnAccent}
                  label="Saving group"
                />
              ) : null}
              <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  desktopGroupGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  desktopGroupCard: {
    width: '23%',
    minHeight: 174,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.lg,
    marginBottom: 0,
  },
  desktopGroupHovered: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.accent,
  },
  desktopGroupName: { flex: 0 },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  searchBox: {
    position: 'relative',
    zIndex: 0,
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    position: 'relative',
    zIndex: 1,
    flex: 1,
    minWidth: 0,
    color: colors.textPrimary,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    paddingVertical: spacing.sm,
  },
  searchIcon: { position: 'relative', zIndex: 1 },
  addGroupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: sizing.touchTarget,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
  },
  addGroupText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  disabled: { opacity: 0.5 },
  notice: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    marginBottom: spacing.md,
  },
  empty: {
    padding: spacing.xxl,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    textAlign: 'center',
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minWidth: 0,
    minHeight: 58,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  groupName: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 18,
    flex: 1,
    minWidth: 0,
  },
  groupCount: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
    flexShrink: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalPanel: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  modalTitle: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 22,
  },
  closeButton: {
    minHeight: sizing.touchTarget,
    minWidth: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameInputFrame: { marginBottom: spacing.lg },
  nameInput: {
    color: colors.textPrimary,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
  },
  saveButton: {
    minHeight: 50,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  saveText: {
    color: colors.textOnAccent,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
});
