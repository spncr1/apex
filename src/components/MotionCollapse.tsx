import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';

import { colors } from '../theme/tokens';
import { motion } from '../theme/motion';

export function MotionCollapse({
  visible,
  children,
}: {
  visible: boolean;
  children: ReactNode;
}) {
  const [height] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(0));
  const [measuredHeight, setMeasuredHeight] = useState(0);

  useEffect(() => {
    if (!measuredHeight) return;
    Animated.parallel([
      Animated.timing(height, {
        toValue: visible ? measuredHeight : 0,
        duration: motion.expandMs,
        useNativeDriver: false,
      }),
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: motion.expandMs,
        useNativeDriver: false,
      }),
    ]).start();
  }, [height, measuredHeight, opacity, visible]);

  return (
    <Animated.View
      style={{ height, opacity, overflow: 'hidden' }}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      <View
        onLayout={(event) => {
          const nextHeight = event.nativeEvent.layout.height;
          if (nextHeight !== measuredHeight) setMeasuredHeight(nextHeight);
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

export function RotatingChevron({
  expanded,
  color = colors.textPrimary,
  size = 24,
}: {
  expanded: boolean;
  color?: string;
  size?: number;
}) {
  const [turn] = useState(() => new Animated.Value(expanded ? 1 : 0));
  useEffect(() => {
    Animated.timing(turn, {
      toValue: expanded ? 1 : 0,
      duration: motion.expandMs,
      useNativeDriver: true,
    }).start();
  }, [expanded, turn]);
  return (
    <Animated.View
      style={{
        transform: [
          {
            rotate: turn.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '180deg'],
            }),
          },
        ],
      }}
    >
      <ChevronDown color={color} size={size} />
    </Animated.View>
  );
}

export function MotionReveal({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [offset] = useState(() => new Animated.Value(8));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.expandMs,
        useNativeDriver: true,
      }),
      Animated.timing(offset, {
        toValue: 0,
        duration: motion.expandMs,
        useNativeDriver: true,
      }),
    ]).start();
  }, [offset, opacity]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: offset }] }}>
      {children}
    </Animated.View>
  );
}
