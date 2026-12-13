import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable as NativePressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';

import { motion } from '../theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(NativePressable);

export function MotionPressable({
  style,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: PressableProps) {
  const [brightness] = useState(() => new Animated.Value(1));
  const hovered = useRef(false);
  const pressed = useRef(false);
  const [hoveredState, setHoveredState] = useState(false);
  const [pressedState, setPressedState] = useState(false);

  useEffect(() => {
    if (disabled) brightness.setValue(1);
  }, [brightness, disabled]);

  const changeBrightness = (target: number) => {
    Animated.timing(brightness, {
      toValue: target,
      duration: motion.feedbackMs,
      useNativeDriver: true,
    }).start();
  };

  // AnimatedPressable on web needs a concrete style value. A style callback
  // drops the base layout, borders, and background of the Pressable.
  const baseStyle =
    typeof style === 'function'
      ? style({ pressed: pressedState, hovered: hoveredState })
      : style;
  const baseOpacity = StyleSheet.flatten(baseStyle)?.opacity;

  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      onHoverIn={(event) => {
        hovered.current = true;
        setHoveredState(true);
        if (!disabled && !pressed.current) changeBrightness(0.94);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        hovered.current = false;
        setHoveredState(false);
        if (!disabled && !pressed.current) changeBrightness(1);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        pressed.current = true;
        setPressedState(true);
        if (!disabled) changeBrightness(0.88);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.current = false;
        setPressedState(false);
        if (!disabled) changeBrightness(hovered.current ? 0.94 : 1);
        onPressOut?.(event);
      }}
      style={[
        baseStyle,
        {
          opacity:
            typeof baseOpacity === 'number'
              ? Animated.multiply(brightness, baseOpacity)
              : brightness,
        },
      ]}
    />
  );
}
