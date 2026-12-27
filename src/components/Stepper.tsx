// Mise Stepper: a quantity changed one step at a time (a typed quantity is a
// text input). C6 draws none, so it follows the C6 outline button: two square
// buttons around a tabular number.
//
// The buttons are drawn at the 40px control height inside 44px targets (R8.4).
// The target is a real box, not hitSlop, which React Native cuts off at the
// parent's edge.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, touchTarget } from '../mobile';
import { fontSize, height, ink, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

export interface StepperProps {
  value: number;
  /** Called with the value one step away. An increase lands within `min` and `max`; a decrease stops at `min` but can stay above `max`. */
  onChange: (value: number) => void;
  /** The − button is off at or under this. */
  min?: number;
  /** The + button is off at or over this. */
  max?: number;
  step?: number;
  /** How the value is shown and read out, such as `1.5 lb`. */
  format?: (value: number) => string;
  /** Last resort (R19.2): both buttons off. */
  disabled?: boolean;
  /** A change is being saved: the stepper looks as it did and ignores changes (R19.1). */
  working?: boolean;
  /** What is being counted, such as "Loaves quantity". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  format = String,
  disabled = false,
  working = false,
  accessibilityLabel = 'Quantity',
  style,
  testID,
}: StepperProps) {
  const lessOff = disabled || value <= min;
  const moreOff = disabled || value >= max;

  const change = (direction: 1 | -1) => {
    if (working || (direction > 0 ? moreOff : lessOff)) return;
    // Rounding drops the float noise of a fractional step (0.1 + 0.2).
    const next = Number((value + direction * step).toFixed(6));
    // Down is not held to `max`: a value left over it (stock fell) comes down one step at a time.
    onChange(direction > 0 ? Math.max(min, Math.min(max, next)) : Math.max(min, next));
  };

  return (
    // One adjustable element to a screen reader: swipe up or down to change it.
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: format(value) }}
      accessibilityState={{ disabled, busy: working }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (actionName === 'increment') change(1);
        if (actionName === 'decrement') change(-1);
      }}
      testID={testID}
      style={[styles.row, style]}
    >
      <StepButton icon="minus" label="Decrease quantity" off={lessOff} working={working} onPress={() => change(-1)} testID={testID && `${testID}-decrease`} />
      <Text numberOfLines={1} style={[styles.value, disabled && styles.valueDisabled]}>
        {format(value)}
      </Text>
      <StepButton icon="plus" label="Increase quantity" off={moreOff} working={working} onPress={() => change(1)} testID={testID && `${testID}-increase`} />
    </View>
  );
}

function StepButton({
  icon,
  label,
  off,
  working,
  onPress,
  testID,
}: {
  icon: 'minus' | 'plus';
  label: string;
  /** Drawn and announced as disabled. */
  off: boolean;
  working: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = !off && (focusedNow || forced === 'focus');
  const inert = off || working;

  return (
    <Pressable
      onPress={onPress}
      disabled={inert}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inert }}
      // TalkBack reads the adjustable row, not its two buttons. A keyboard still reaches them.
      importantForAccessibility="no-hide-descendants"
      testID={testID}
      style={styles.target}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.face,
            !inert && (pressed || forced === 'pressed') && styles.facePressed,
            off && styles.faceOff,
            focused && styles.ring,
          ]}
        >
          <Icon name={icon} size={16} style={styles.glyph} tintColor={off ? ink.ink3 : ink.ink1} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  target: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  face: {
    width: height.control,
    height: height.control,
    borderRadius: radius.control,
    borderWidth: 1,
    // The outline button's border, not borderControl: web's steppers are outline buttons.
    borderColor: surfaces.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facePressed: { backgroundColor: surfaces.tint },
  faceOff: { borderColor: surfaces.border },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  glyph: { width: 16, height: 16 },
  value: {
    minWidth: 32,
    paddingHorizontal: 4,
    textAlign: 'center',
    fontFamily: fonts.display.bold,
    fontSize: fontSize.body,
    fontVariant: ['tabular-nums'],
    color: ink.ink1,
  },
  valueDisabled: { color: ink.ink3 },
});
