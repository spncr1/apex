import { useEffect, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, typography } from '../theme/tokens';
import { ApexLogo } from './ApexLogo';

export function ThunderbellLoader({
  compact = false,
  fullScreen = false,
  label = 'Loading',
  style,
  color = colors.accent,
  size,
}: {
  compact?: boolean;
  fullScreen?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
  color?: string;
  size?: number;
}) {
  const [flash] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(flash, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(flash, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.delay(480),
      ]),
    );
    pulse.start();
    return () => {
      pulse.stop();
    };
  }, [flash]);

  const logoSize = size ?? (compact ? 26 : 72);
  const markWidth = (logoSize * 180) / 150;
  return (
    <View
      style={[
        styles.container,
        compact && styles.foreground,
        fullScreen && styles.fullScreen,
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <View style={{ width: markWidth, height: logoSize }}>
        <Animated.View
          style={{
            opacity: flash.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 1],
            }),
          }}
        >
          <ApexLogo height={logoSize} markOnly color={color} />
        </Animated.View>
      </View>
      {fullScreen ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  foreground: { position: 'relative', zIndex: 1 },
  fullScreen: { flex: 1, backgroundColor: colors.background },
  label: {
    marginTop: 8,
    color: colors.textMuted,
    fontFamily: typography.family.semibold,
    fontSize: 14,
  },
});
