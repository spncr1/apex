import { CheckCircle2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import { motion } from '../theme/motion';
import { colors, typography } from '../theme/tokens';
import { ThunderbellLoader } from './ThunderbellLoader';

export function CompletionCelebration({
  partial,
  onDone,
}: {
  partial: boolean;
  onDone: () => void;
}) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.8));
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.delay(motion.celebrationMs - 570),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    const timeout = setTimeout(() => onDoneRef.current(), motion.celebrationMs);
    return () => {
      clearTimeout(timeout);
      animation.stop();
    };
  }, [opacity, scale]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.overlay, { opacity }]}
      accessibilityRole="alert"
      accessibilityLabel={partial ? 'Workout logged' : 'Workout complete'}
    >
      <Animated.View style={[styles.content, { transform: [{ scale }] }]}>
        <CheckCircle2 color={colors.accent} size={50} />
        <Text style={styles.title}>
          {partial ? 'WORKOUT LOGGED' : 'WORKOUT COMPLETE'}
        </Text>
        <ThunderbellLoader label="Workout completion" size={104} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    alignItems: 'center',
    gap: 20,
    padding: 24,
  },
  title: {
    color: colors.accent,
    fontFamily: typography.family.semibold,
    fontSize: 28,
    letterSpacing: 2,
    textAlign: 'center',
  },
});
