import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../theme/tokens';

/** A plain chamfered fill and outline for existing controls and fields. */
export function ChamferedSurface({
  fill = 'none',
  stroke = colors.border,
  cut = 10,
}: {
  fill?: string;
  stroke?: string;
  cut?: number;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height } = size;
  const corner = Math.min(cut, width / 4, height / 4);
  const inset = stroke === 'none' ? 0 : 0.5;
  const right = width - inset;
  const bottom = height - inset;
  const outline = `M ${corner} ${inset} H ${right - corner} L ${right} ${corner} V ${bottom - corner} L ${right - corner} ${bottom} H ${corner} L ${inset} ${bottom - corner} V ${corner} Z`;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, fill !== 'none' && styles.background]}
      onLayout={(event) => {
        const { width: nextWidth, height: nextHeight } =
          event.nativeEvent.layout;
        if (width !== nextWidth || height !== nextHeight) {
          setSize({ width: nextWidth, height: nextHeight });
        }
      }}
    >
      {width > 0 && height > 0 ? (
        <Svg width={width} height={height}>
          <Path d={outline} fill={fill} stroke={stroke} strokeWidth={1} />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ background: { zIndex: -1 } });
