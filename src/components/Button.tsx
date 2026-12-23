// Mise Button (§5): one primary (tomato), secondary solid (stone), outline,
// text-danger; 40px tall, 32px compact; the label is a caps verb. Plus a
// neutral `text` variant, because the apps' ghost button has no Mise name.
//
// Strict Mise geometry (decision 2 of 51EAT-430): radius.control, labels 11px caps at
// .12em. The visual height stays 40 or 32; hitSlop grows the touch target to 44.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, hitSlop, primaryLabel } from '../mobile';
import { derived, fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'textDanger' | 'textInverse';
export type ButtonSize = 'default' | 'compact';
export type ButtonState = 'rest' | 'pressed' | 'disabled' | 'working';

export interface ButtonProps {
  /** A caps verb: SAVE, PUBLISH. Drawn in capitals whatever case it is written in. */
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Last resort (R19.2): prefer an enabled button that says what is missing when pressed. */
  disabled?: boolean;
  /** The work is under way: the button keeps its colours and its label, and ignores presses (R19.1). */
  working?: boolean;
  /** Shown instead of `label` while working: PUBLISH → PUBLISHING. The button keeps the wider label's width. */
  workingLabel?: string;
  /** Stretch to the parent's width. Default false: the button is as wide as its label. */
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

type Appearance = { backgroundColor: string; borderColor: string; labelColor: string; opacity: number };

const CLEAR = 'rgba(0, 0, 0, 0)';

/** What each variant draws in each state. Focus adds a ring and changes none of these. */
export function buttonAppearance(variant: ButtonVariant, state: ButtonState): Appearance {
  const { tomato, stone, milk, fleece } = palette;
  if (state === 'disabled') {
    switch (variant) {
      // Still the action, but faded and plainly unavailable (R24.11 follow-up).
      case 'primary':
        return { backgroundColor: control.disabledPrimary, borderColor: CLEAR, labelColor: milk, opacity: 1 };
      case 'secondary':
        return { backgroundColor: fleece, borderColor: CLEAR, labelColor: stone, opacity: 1 };
      case 'outline':
        return { backgroundColor: CLEAR, borderColor: surfaces.border, labelColor: ink.ink3, opacity: 1 };
      case 'textInverse':
        return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: milk, opacity: 0.4 };
      default:
        return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: ink.ink3, opacity: 1 };
    }
  }
  const pressed = state === 'pressed';
  switch (variant) {
    case 'primary':
      return { backgroundColor: pressed ? derived.tomatoHover : tomato, borderColor: CLEAR, labelColor: milk, opacity: 1 };
    case 'secondary':
      return { backgroundColor: stone, borderColor: CLEAR, labelColor: milk, opacity: pressed ? 0.85 : 1 };
    case 'outline':
      return { backgroundColor: pressed ? surfaces.tint : CLEAR, borderColor: surfaces.borderStrong, labelColor: stone, opacity: 1 };
    case 'text':
      return { backgroundColor: pressed ? surfaces.tint : CLEAR, borderColor: CLEAR, labelColor: stone, opacity: 1 };
    case 'textDanger':
      return { backgroundColor: pressed ? surfaces.tint : CLEAR, borderColor: CLEAR, labelColor: tomato, opacity: 1 };
    // For an inverse (stone) surface such as a toast: a milk label that dims while pressed.
    case 'textInverse':
      return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: milk, opacity: pressed ? 0.7 : 1 };
  }
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'default',
  disabled = false,
  working = false,
  workingLabel,
  fullWidth = false,
  accessibilityLabel,
  style,
  testID,
}: ButtonProps) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  const compact = size === 'compact';
  const shown = working && workingLabel ? workingLabel : label;
  const widest = workingLabel && workingLabel.length > label.length ? workingLabel : label;
  const inert = disabled || working;
  const primary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={inert}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      hitSlop={compact ? hitSlop.controlSm : hitSlop.control}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? shown}
      accessibilityState={{ disabled: inert, busy: working }}
      testID={testID}
      style={({ pressed }) => {
        const a = buttonAppearance(variant, disabled ? 'disabled' : working ? 'working' : pressed || forced === 'pressed' ? 'pressed' : 'rest');
        return [
          styles.base,
          compact ? styles.compact : styles.default,
          variant === 'outline' && styles.outline,
          {
            backgroundColor: a.backgroundColor,
            borderColor: a.borderColor,
            opacity: a.opacity,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
          },
          focused && styles.ring,
          style,
        ];
      }}
    >
      <View style={styles.labelBox}>
        {/* Reserves the wider of the two labels so PUBLISH → PUBLISHING does not move neighbours. */}
        {widest !== shown ? (
          <Text accessible={false} importantForAccessibility="no" style={[styles.label, primary && styles.labelPrimary, styles.sizer]}>
            {widest}
          </Text>
        ) : null}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            primary && styles.labelPrimary,
            { color: buttonAppearance(variant, disabled ? 'disabled' : 'rest').labelColor },
            widest !== shown && styles.overlaid,
          ]}
        >
          {shown}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  default: { minHeight: height.control },
  compact: { minHeight: height.controlSm, paddingHorizontal: 12 },
  outline: { borderWidth: 1 },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  labelBox: { alignItems: 'center', justifyContent: 'center' },
  label: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    lineHeight: 16,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  // R24.11: only a primary button's label is larger; the rest stay at the 11px label size.
  labelPrimary: {
    fontSize: primaryLabel.fontSize,
    letterSpacing: primaryLabel.fontSize * primaryLabel.letterSpacing,
    lineHeight: primaryLabel.lineHeight,
  },
  sizer: { opacity: 0 },
  overlaid: { position: 'absolute', left: 0, right: 0 },
});
