import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '../theme/tokens';
import { CutoutArtwork } from '../features/artwork/ArtworkLayers';
import type { ArtworkEntry } from '../features/artwork/artworkLibrary';
import { useIronManArtworkSize } from '../features/artwork/useIronManArtworkSize';
import { useDesktopLayout } from '../theme/useDesktopLayout';
import { AccountButton } from './AccountButton';
import { ApexBrand } from './ApexBrand';
import { ElectricAtmosphere } from './ElectricAtmosphere';

export function ScreenFrame({
  eyebrow,
  title,
  subtitle,
  artwork,
  artworkStyle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  artwork?: ArtworkEntry;
  artworkStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const desktop = useDesktopLayout();
  const ironManSize = useIronManArtworkSize();
  const isIronMan = artwork?.hero === 'iron-man';
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          desktop && styles.desktopContent,
        ]}
      >
        <ElectricAtmosphere />
        {!desktop && <ApexBrand />}
        <AccountButton style={styles.accountButton} />
        <View
          style={[
            styles.headingArea,
            artwork && styles.headingAreaWithArtwork,
            isIronMan && { minHeight: ironManSize.height },
          ]}
        >
          {artwork ? (
            <CutoutArtwork
              artwork={artwork}
              style={[
                styles.headerArtwork,
                desktop && styles.desktopHeaderArtwork,
                artworkStyle,
                isIronMan && {
                  right: desktop
                    ? -spacing.lg
                    : -(spacing.xxl + spacing.xl + spacing.lg),
                  top: desktop ? -spacing.lg : -spacing.sm,
                },
              ]}
            />
          ) : null}
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowMark} />
            <Text style={styles.eyebrow}>{eyebrow}</Text>
          </View>
          <Text style={[styles.title, artwork && styles.titleWithArtwork]}>
            {title}
          </Text>
          <Text
            style={[styles.subtitle, artwork && styles.subtitleWithArtwork]}
          >
            {subtitle}
          </Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    position: 'relative',
    width: '100%',
    padding: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 120,
  },
  accountButton: { right: spacing.lg },
  desktopContent: {
    maxWidth: 1220,
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
  },
  headingArea: { position: 'relative' },
  headingAreaWithArtwork: { minHeight: 170 },
  headerArtwork: {
    position: 'absolute',
    right: -spacing.sm,
    top: -spacing.sm,
    width: '43%',
    height: 180,
  },
  desktopHeaderArtwork: { width: 220, height: 205, right: 0, top: -spacing.lg },
  titleWithArtwork: { maxWidth: '72%' },
  subtitleWithArtwork: { maxWidth: '66%' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrowMark: {
    width: 5,
    height: 20,
    borderRadius: 3,
    backgroundColor: colors.accent,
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
    marginTop: spacing.sm,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.body,
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
  },
});
