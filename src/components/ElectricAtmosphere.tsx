import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, sizing, spacing } from '../theme/tokens';
import { useDesktopLayout } from '../theme/useDesktopLayout';

/** Sparse lightning behind the heading and first card. */
export function ElectricAtmosphere() {
  const desktop = useDesktopLayout();
  return (
    <View
      pointerEvents="none"
      style={[styles.atmosphere, !desktop && styles.mobileAtmosphere]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 540"
        preserveAspectRatio="none"
      >
        <Path
          d="M -8 178 L 8 155 L 4 150 L 32 124 L 39 128 L 60 101 L 56 97 L 85 83 L 100 62 L 110 67 L 137 39 L 143 44 L 168 17"
          stroke={colors.electricGlow}
          strokeWidth={5}
          fill="none"
        />
        <Path
          d="M -8 178 L 8 155 L 4 150 L 32 124 L 39 128 L 60 101 L 56 97 L 85 83 L 100 62 L 110 67 L 137 39 L 143 44 L 168 17 M 60 101 L 38 104 L 25 116 M 110 67 L 106 86 L 92 100"
          stroke={colors.electricLine}
          strokeWidth={0.8}
          fill="none"
          opacity={0.48}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  atmosphere: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 540,
    overflow: 'hidden',
  },
  mobileAtmosphere: { top: sizing.touchTarget + spacing.sm + spacing.xs },
});
