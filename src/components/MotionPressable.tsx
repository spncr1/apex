import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Pressable as NativePressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';

import { motion } from '../theme/motion';
import { ElectricFrame } from './ElectricFrame';

const AnimatedPressable = Animated.createAnimatedComponent(NativePressable);

export function MotionPressable({
  style,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  disabled,
  electricFlash = false,
  electricTone = 'default',
  children,
  ...props
}: PressableProps & {
  electricFlash?: boolean;
  electricTone?: 'default' | 'inverse';
}) {
  const [brightness] = useState(() => new Animated.Value(1));
  const [flash] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);
  const hovered = useRef(false);
  const pressed = useRef(false);
  const [hoveredState, setHoveredState] = useState(false);
  const [pressedState, setPressedState] = useState(false);

  useEffect(() => {
    if (disabled) brightness.setValue(1);
  }, [brightness, disabled]);

  useEffect(() => {
    if (!electricFlash) return;
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => subscription.remove();
  }, [electricFlash]);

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
        if (electricFlash && !disabled && !reduceMotion) {
          flash.stopAnimation();
          flash.setValue(1);
          Animated.timing(flash, {
            toValue: 0,
            duration: motion.electricFlashMs,
            useNativeDriver: true,
          }).start();
        }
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
    >
      {typeof children === 'function'
        ? children({ pressed: pressedState, hovered: hoveredState })
        : children}
      {electricFlash ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: flash }]}
        >
          <ElectricFrame active maskCorners={false} tone={electricTone} />
        </Animated.View>
      ) : null}
    </AnimatedPressable>
  );
}
