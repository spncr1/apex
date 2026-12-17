import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../theme/tokens';

export const chamferedForeground = { position: 'relative', zIndex: 1 } as const;

export function ChamferedFill({
  cut = 9,
  focused = false,
  tone = 'plain',
}: {
  cut?: number;
  focused?: boolean;
  tone?: 'plain' | 'accent' | 'surface' | 'elevated';
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height } = size;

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
          <Path
            d={`M ${cut} 0 H ${width - cut} L ${width} ${cut} V ${height - cut} L ${width - cut} ${height} H ${cut} L 0 ${height - cut} V ${cut} Z`}
            fill={
              tone === 'surface'
                ? colors.surface
                : tone === 'elevated'
                  ? colors.surfaceElevated
                  : colors.accent
            }
            stroke={
              tone === 'surface' || tone === 'elevated'
                ? colors.border
                : tone === 'accent' || focused
                  ? colors.textOnAccent
                  : 'none'
            }
            strokeWidth={tone === 'plain' && !focused ? 0 : 1.5}
          />
          {tone !== 'plain' ? (
            <>
              <Path
                d={`M 2 ${Math.min(height * 0.44, 35)} V ${cut} L ${cut} 2 H ${Math.min(width * 0.38, 90)}`}
                fill="none"
                stroke={
                  tone === 'accent' ? colors.textOnAccent : colors.electricLine
                }
                strokeWidth={2}
                opacity={0.75}
              />
              <Path
                d={`M ${Math.max(width * 0.62, width - 90)} ${height - 2} H ${width - cut} L ${width - 2} ${height - cut} V ${Math.max(height * 0.56, height - 35)}`}
                fill="none"
                stroke={
                  tone === 'accent' ? colors.textOnAccent : colors.electricLine
                }
                strokeWidth={2}
                opacity={0.75}
              />
            </>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}
