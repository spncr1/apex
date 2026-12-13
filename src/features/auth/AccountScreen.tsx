import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { ChevronLeft, LogOut } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApexBrand } from '../../components/ApexBrand';
import { ElectricAtmosphere } from '../../components/ElectricAtmosphere';
import { ElectricFrame } from '../../components/ElectricFrame';
import { CutoutArtwork } from '../artwork/ArtworkLayers';
import { usePageArtwork } from '../artwork/useArtwork';
import { colors, radii, sizing, spacing, typography } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';
import { useAuth } from './AuthProvider';

export function AccountScreen() {
  const router = useRouter();
  const desktop = useDesktopLayout();
  const { accountStandalone: standaloneArtwork } = usePageArtwork('account');
  const { session, status, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const signOutError = await signOut();
      if (signOutError) setError(signOutError);
    } catch {
      setError('Could not sign out. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.content, desktop && styles.desktopContent]}>
        <ElectricAtmosphere />
        <Pressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/(tabs)')
          }
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={23} color={colors.textPrimary} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <ApexBrand />

        <View style={styles.card}>
          <ElectricFrame variant="feature" />
          <Text style={styles.heading}>
            {status === 'offline' ? 'You’re offline.' : 'You’re signed in.'}
          </Text>
          <Text style={styles.detail}>
            {status === 'offline'
              ? 'Connect to refresh your sign-in.'
              : session?.user.email}
          </Text>

          {error ? (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}

          <Pressable
            style={styles.signOutButton}
            onPress={() => void handleSignOut()}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            accessibilityState={{ disabled: busy }}
          >
            {busy ? (
              <ThunderbellLoader compact label="Signing out" />
            ) : (
              <LogOut size={20} color={colors.textPrimary} />
            )}
            <Text style={styles.signOutText}>
              {busy ? 'Signing out…' : 'Sign out'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.standaloneArea}>
          <CutoutArtwork
            artwork={standaloneArtwork}
            style={[
              styles.standaloneArtwork,
              desktop && styles.desktopStandaloneArtwork,
            ]}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    position: 'relative',
    flex: 1,
    padding: spacing.xl,
    paddingTop: spacing.lg,
  },
  desktopContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: spacing.xxl,
  },
  backButton: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.xl,
    zIndex: 1,
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
  standaloneArea: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    overflow: 'hidden',
    marginTop: spacing.xl,
  },
  standaloneArtwork: { width: '100%', maxWidth: 360, height: 420 },
  desktopStandaloneArtwork: { maxWidth: 420, height: 500 },
  card: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },
  heading: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.title,
    marginBottom: spacing.sm,
  },
  detail: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    marginBottom: spacing.xl,
  },
  error: {
    color: colors.danger,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
    marginBottom: spacing.lg,
  },
  signOutButton: {
    minHeight: sizing.touchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  signOutText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: typography.size.body,
  },
});
