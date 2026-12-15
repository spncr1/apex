import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors } from '../theme/tokens';

type FrameVariant = 'feature' | 'card' | 'navigation';

/** Chamfered edge and corner cutouts for a surface without changing its layout. */
export function ElectricFrame({
  variant = 'card',
  active = false,
  cutoutColor = colors.background,
  maskCorners = true,
  outlineColor,
  tone = 'default',
}: {
  variant?: FrameVariant;
  active?: boolean;
  cutoutColor?: string;
  maskCorners?: boolean;
  outlineColor?: string;
  tone?: 'default' | 'inverse';
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const gradientId = `electric-edge-${useId().replace(/:/g, '')}`;
  const { width, height } = size;
  const cut = variant === 'navigation' ? 16 : variant === 'feature' ? 15 : 10;
  const inset = 1;
  const right = width - inset;
  const bottom = height - inset;
  const outline = `M ${cut} ${inset} H ${right - cut} L ${right} ${cut} V ${bottom - cut} L ${right - cut} ${bottom} H ${cut} L ${inset} ${bottom - cut} V ${cut} Z`;
  const upperLight = `M ${inset} ${Math.min(height * 0.38, 55)} V ${cut} L ${cut} ${inset} H ${Math.min(width * 0.36, 125)}`;
  const lowerLight = `M ${Math.max(width * 0.68, width - 120)} ${bottom} H ${right - cut} L ${right} ${bottom - cut} V ${Math.max(height * 0.72, height - 62)}`;
  const strength = active ? 1 : variant === 'feature' ? 0.84 : 0.55;
  const lineColor =
    tone === 'inverse' ? colors.textOnAccent : colors.electricLine;
  const glowColor =
    tone === 'inverse' ? 'rgba(11, 18, 32, 0.18)' : colors.electricGlow;
  const seamColor =
    tone === 'inverse' ? 'rgba(11, 18, 32, 0.55)' : colors.electricSeam;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.overlay]}
      onLayout={(event) => {
        const { width: nextWidth, height: nextHeight } =
          event.nativeEvent.layout;
        if (width !== nextWidth || height !== nextHeight)
          setSize({ width: nextWidth, height: nextHeight });
      }}
    >
      {width > 0 && height > 0 ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={lineColor} stopOpacity="0.9" />
              <Stop offset="0.62" stopColor={lineColor} stopOpacity="0.34" />
              <Stop offset="1" stopColor={lineColor} stopOpacity="0.9" />
            </LinearGradient>
          </Defs>
          {maskCorners ? (
            <Path
              d={`M 0 0 H ${cut + 1} L 0 ${cut + 1} Z M ${width} 0 H ${width - cut - 1} L ${width} ${cut + 1} Z M ${width} ${height} V ${height - cut - 1} L ${width - cut - 1} ${height} Z M 0 ${height} H ${cut + 1} L 0 ${height - cut - 1} Z`}
              fill={cutoutColor}
            />
          ) : null}
          <Path
            d={outline}
            stroke={outlineColor ?? seamColor}
            strokeWidth={outlineColor ? 2 : 1.2}
            fill="none"
          />
          <Path
            d={upperLight}
            stroke={glowColor}
            strokeWidth={7}
            fill="none"
            opacity={strength}
          />
          <Path
            d={lowerLight}
            stroke={glowColor}
            strokeWidth={7}
            fill="none"
            opacity={strength}
          />
          <Path
            d={upperLight}
            stroke={`url(#${gradientId})`}
            strokeWidth={1.8}
            fill="none"
            opacity={strength}
          />
          <Path
            d={lowerLight}
            stroke={lineColor}
            strokeWidth={1.8}
            fill="none"
            opacity={strength}
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ overlay: { zIndex: 2 } });
