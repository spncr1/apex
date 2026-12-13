import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors } from '../theme/tokens';

type FrameVariant = 'feature' | 'card' | 'navigation';

/** Decorative border drawn inside an existing surface without changing its layout. */
export function ElectricFrame({
  variant = 'card',
  active = false,
}: {
  variant?: FrameVariant;
  active?: boolean;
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
  const seam = `M ${Math.max(cut + 8, width - 94)} ${bottom - 8} H ${Math.max(cut + 22, width - 63)} L ${Math.max(cut + 31, width - 54)} ${bottom - 17}`;
  const strength = active ? 1 : variant === 'feature' ? 0.84 : 0.55;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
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
              <Stop offset="0" stopColor={colors.accent} stopOpacity="0.9" />
              <Stop
                offset="0.62"
                stopColor={colors.accent}
                stopOpacity="0.34"
              />
              <Stop offset="1" stopColor={colors.accent} stopOpacity="0.9" />
            </LinearGradient>
          </Defs>
          <Path
            d={outline}
            stroke={colors.electricSeam}
            strokeWidth={1.2}
            fill="none"
          />
          <Path
            d={upperLight}
            stroke={colors.electricGlow}
            strokeWidth={7}
            fill="none"
            opacity={strength}
          />
          <Path
            d={lowerLight}
            stroke={colors.electricGlow}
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
            stroke={colors.electricLine}
            strokeWidth={1.8}
            fill="none"
            opacity={strength}
          />
          {variant !== 'card' ? (
            <>
              <Path
                d={seam}
                stroke={colors.electricSeam}
                strokeWidth={1}
                fill="none"
              />
              <Path
                d={`M ${right - 44} ${bottom - 5} l 7 -8 M ${right - 35} ${bottom - 5} l 7 -8 M ${right - 26} ${bottom - 5} l 7 -8`}
                stroke={colors.electricLine}
                strokeWidth={2}
                opacity={strength}
              />
            </>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}
