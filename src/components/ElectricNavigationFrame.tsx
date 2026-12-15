import { usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';

import { motion } from '../theme/motion';
import { ElectricFrame } from './ElectricFrame';

export function ElectricNavigationFrame() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const [flash] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (reduceMotion) return;
    flash.stopAnimation();
    flash.setValue(1);
    const animation = Animated.timing(flash, {
      toValue: 0,
      duration: motion.electricFlashMs,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [flash, pathname, reduceMotion]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ElectricFrame variant="navigation" active />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: flash }]}>
        <ElectricFrame variant="navigation" active maskCorners={false} />
      </Animated.View>
    </View>
  );
}
