import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '../theme/tokens';

/** Straight bar with a soft halo that fades outside its layout bounds. */
export function ElectricAccentMark() {
  const glowId = `accent-glow-${useId().replace(/:/g, '')}`;

  return (
    <View pointerEvents="none" style={styles.barSpace}>
      <Svg width={24} height={40} viewBox="0 0 24 40" style={styles.glow}>
        <Defs>
          <RadialGradient
            id={glowId}
            gradientUnits="userSpaceOnUse"
            cx={12}
            cy={20}
            rx={12}
            ry={20}
          >
            <Stop offset="0" stopColor={colors.accent} stopOpacity={0.55} />
            <Stop offset="0.45" stopColor={colors.accent} stopOpacity={0.18} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={24} height={40} fill={`url(#${glowId})`} />
        <Rect x={10} y={8} width={4} height={24} fill={colors.accent} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  barSpace: { width: 8, height: 24 },
  glow: { position: 'absolute', left: -8, top: -8 },
});
