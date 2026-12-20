import { MotionPressable as Pressable } from './MotionPressable';
import { usePathname, useRouter } from 'expo-router';
import {
  CalendarDays,
  ChartNoAxesCombined,
  Dumbbell,
  House,
  UserRound,
  UsersRound,
} from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../features/auth/AuthProvider';
import { colors, spacing, typography } from '../theme/tokens';
import { ApexLogo } from './ApexLogo';
import { ElectricFrame } from './ElectricFrame';
import { ChamferedFill, chamferedForeground } from './ChamferedFill';

const links = [
  { label: 'Home', path: '/', icon: House },
  { label: 'Plan', path: '/plan', icon: CalendarDays },
  { label: 'Exercises', path: '/exercises', icon: Dumbbell },
  { label: 'Progress', path: '/progress', icon: ChartNoAxesCombined },
  { label: 'Social', path: '/social', icon: UsersRound },
] as const;

export function DesktopSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { session } = useAuth();
  const email = session?.user.email;

  return (
    <View style={styles.sidebar}>
      <View style={styles.brand}>
        <ApexLogo height={72} />
      </View>
      <View style={styles.links}>
        {links.map(({ label, path, icon: Icon }) => {
          const selected =
            path === '/' ? pathname === '/' : pathname.startsWith(path);
          return (
            <Pressable
              key={path}
              onPress={() => router.navigate(path)}
              style={({ hovered }) => [
                styles.link,
                selected && styles.selected,
                hovered && !selected && styles.hovered,
              ]}
              accessibilityRole="link"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              electricFlash
              electricTone={selected ? 'inverse' : 'default'}
            >
              {selected ? (
                <ChamferedFill tone="accent" />
              ) : (
                <ElectricFrame cutoutColor={colors.surface} />
              )}
              <View style={selected ? chamferedForeground : undefined}>
                <Icon
                  size={23}
                  color={selected ? colors.textOnAccent : colors.textPrimary}
                />
              </View>
              <Text style={[styles.linkText, selected && styles.selectedText]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={() => router.push('/account')}
        style={({ hovered }) => [
          styles.profile,
          pathname === '/account' && styles.profileSelected,
          hovered && styles.hovered,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Open account"
        electricFlash
      >
        <ElectricFrame cutoutColor={colors.surface} />
        <View style={styles.profileIcon}>
          <UserRound size={22} color={colors.textPrimary} />
        </View>
        <View style={styles.profileText}>
          <Text style={styles.profileTitle}>Account</Text>
          <Text style={styles.profileEmail} numberOfLines={1}>
            {email ?? 'Offline account'}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    position: 'relative',
    width: 236,
    flexShrink: 0,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  brand: { alignItems: 'center', marginBottom: 48 },
  links: { gap: spacing.sm },
  link: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  selected: { backgroundColor: 'transparent' },
  hovered: { backgroundColor: colors.surfaceElevated },
  linkText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  selectedText: { color: colors.textOnAccent },
  profile: {
    marginTop: 'auto',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  profileSelected: { backgroundColor: colors.surfaceElevated },
  profileIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { flex: 1, minWidth: 0 },
  profileTitle: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.label,
  },
  profileEmail: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: 11,
  },
});
