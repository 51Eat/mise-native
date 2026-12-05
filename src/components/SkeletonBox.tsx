// A placeholder bar for loading content (R19.4: a skeleton in place, never a
// dimmed row or a spinner over 1s). It pulses between two opacities, once per
// `duration.dialog`, and holds still when the system asks for reduced motion
// (R6.5).
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { duration, palette, radius } from '../tokens.generated';

export interface SkeletonBoxProps {
  width: DimensionValue;
  height: number;
  /** Default radius.surface. */
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const SKELETON_OPACITY = { low: 0.4, high: 0.9 } as const;

export function SkeletonBox({ width, height, borderRadius = radius.surface, style }: SkeletonBoxProps) {
  const opacity = useRef(new Animated.Value(SKELETON_OPACITY.low)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.()).then((v) => alive && setReduceMotion(!!v));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: SKELETON_OPACITY.high, duration: duration.dialog, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: SKELETON_OPACITY.low, duration: duration.dialog, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity, reduceMotion]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[{ width, height, borderRadius, backgroundColor: palette.fleece, opacity }, style]}
    />
  );
}
