// Mise Checkbox, for choices and consent (an on/off setting is a Switch).
// Anatomy from web's mise/ui/Checkbox.vue and C13: pine with a milk check when
// ticked, a control-outline (3:1) box when not. Focus, error and disabled follow the
// C6 field and toggle. The label and error are part of the press target.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, touchTarget } from '../mobile';
import { fontSize, ink, palette, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

export interface CheckboxProps {
  /** What is being chosen or agreed to. Part of the press target; wraps as long as it needs. */
  label: string;
  checked: boolean;
  /** Called with the value the box should take. */
  onChange: (checked: boolean) => void;
  /** What is wrong and how to fix it. Turns the box tomato. */
  error?: string | null;
  /** Last resort (R19.2): prefer an enabled box and say what is missing with `error`. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** The drawn box. Web's is 16px in a table row; a phone draws it at 20. */
const BOX = 20;

/**
 * R3.6: a checkbox takes a fixed 4px corner, not a scale step. At control (12)
 * the box draws as a circle and reads as a radio. Web's Checkbox uses the same 4.
 */
const CHECKBOX_RADIUS = 4;

export function Checkbox({ label, checked, onChange, error, disabled = false, style, testID }: CheckboxProps) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = !disabled && (focusedNow || forced === 'focus');

  return (
    <Pressable
      onPress={() => onChange(!checked)}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="checkbox"
      // In the name, not a hint: VoiceOver users can turn hints off.
      accessibilityLabel={error ? `${label}, ${error}` : label}
      accessibilityState={{ checked, disabled }}
      testID={testID}
      style={[styles.target, style]}
    >
      {({ pressed }) => {
        const down = !disabled && (pressed || forced === 'pressed');
        return (
          <>
            <View
              style={[
                styles.box,
                down && styles.boxPressed,
                checked && styles.boxChecked,
                checked && down && styles.boxCheckedPressed,
                disabled && styles.boxDisabled,
                // As in TextField: error wins over focus, and its ring is tomato.
                focused && styles.ring,
                error ? styles.boxInvalid : null,
              ]}
            >
              {checked ? <Icon name="checkmark" size={14} style={styles.check} tintColor={disabled ? ink.ink3 : ink.inkInvert} /> : null}
            </View>
            <View style={styles.text}>
              <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
              {error ? (
                <Text accessibilityLiveRegion="polite" style={styles.error}>
                  {error}
                </Text>
              ) : null}
            </View>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: touchTarget,
    // Centres a one-line row in the 44px target and keeps the box on the first line of a longer one.
    paddingVertical: (touchTarget - BOX) / 2,
  },
  box: {
    width: BOX,
    height: BOX,
    borderRadius: CHECKBOX_RADIUS,
    borderWidth: 1,
    borderColor: surfaces.borderControl,
    backgroundColor: surfaces.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Darker than rest, as web moves its hover borders to ink-2.
  boxPressed: { borderColor: ink.ink2, backgroundColor: surfaces.tint },
  boxChecked: { borderColor: control.accent, backgroundColor: control.accent },
  boxCheckedPressed: { opacity: 0.85 },
  boxDisabled: { borderColor: surfaces.border, backgroundColor: surfaces.tint },
  ring: {
    borderColor: control.accent,
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  boxInvalid: { borderColor: palette.tomato, outlineColor: control.focusRingErrorColor },
  check: { width: 14, height: 14 },
  text: { flex: 1, gap: 4 },
  // A line as tall as the box, so the two line up.
  label: { fontFamily: fonts.body.regular, fontSize: fontSize.body, lineHeight: BOX, color: ink.ink1 },
  labelDisabled: { color: ink.ink3 },
  error: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 18, color: palette.tomato },
});
