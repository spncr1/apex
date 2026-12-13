import { useEffect, useState } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { motion } from '../theme/motion';

export function AnimatedNumber({
  value,
  suffix = '',
  format,
}: {
  value: number | undefined;
  suffix?: string;
  format?: (value: number) => string;
}) {
  const [animated] = useState(() => new Animated.Value(0));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const listener = animated.addListener(({ value: current }) =>
      setDisplay(Math.round(current)),
    );
    return () => animated.removeListener(listener);
  }, [animated]);

  useEffect(() => {
    if (value === undefined) {
      animated.stopAnimation();
      animated.setValue(0);
      return;
    }

    const animation = Animated.timing(animated, {
      toValue: value,
      duration: motion.progressMs,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [animated, value]);

  return (
    <>
      {format ? format(display) : display}
      {suffix}
    </>
  );
}

export function AnimatedProgressFill({
  progress,
  style,
}: {
  progress: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [value] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(value, {
      toValue: Math.max(0, Math.min(progress, 100)),
      duration: motion.progressMs,
      useNativeDriver: false,
    }).start();
  }, [progress, value]);

  return (
    <Animated.View
      style={[
        style,
        {
          width: value.interpolate({
            inputRange: [0, 100],
            outputRange: ['0%', '100%'],
          }),
        },
      ]}
    />
  );
}
