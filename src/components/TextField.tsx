// Mise Field (§5): label in caps above, a 40px control, help or error 14px
// below, focus is the pine ring. Errors name the fix, not the failure
// (R14.2/R20): write "Enter a price like 4.50", not "Invalid price".
import { forwardRef, useState, type ComponentType } from 'react';
import { StyleSheet, Text, View, type TextInput as RNTextInput, type TextInputProps } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts } from '../mobile';
import { fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';
import { TextInput } from './TextInput';

export interface TextFieldProps extends TextInputProps {
  label: string;
  /** What is wrong and how to fix it. Turns the border tomato. */
  error?: string | null;
  /** One line under the control, in meta size. Hidden while there is an error. */
  help?: string;
  /** Fixed text at the start of the control, such as "https://". Not part of `value`. */
  prefix?: string;
  /** Draws this instead of TextInput, such as a masked input. It must take TextInput's props and ref. */
  inputComponent?: ComponentType<any>;
}

export const TextField = forwardRef<RNTextInput, TextFieldProps>(function TextField(
  { label, error, help, prefix, inputComponent, multiline, editable = true, style, onFocus, onBlur, accessibilityLabel, ...props },
  ref,
) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  const Input: ComponentType<any> = inputComponent ?? TextInput;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.box,
          multiline && styles.boxMultiline,
          !editable && styles.boxDisabled,
          // Error wins over focus: the border stays tomato and the ring is tomato too.
          error ? styles.boxInvalid : null,
          focused && styles.boxFocused,
          focused && !error && styles.boxFocusedPine,
        ]}
      >
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <Input
          ref={ref}
          {...(inputComponent ? null : { focusRing: false })}
          placeholderTextColor={ink.ink3}
          selectionColor={control.accent}
          {...props}
          multiline={multiline}
          editable={editable}
          accessibilityLabel={accessibilityLabel ?? label}
          onFocus={(e: Parameters<NonNullable<TextInputProps["onFocus"]>>[0]) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e: Parameters<NonNullable<TextInputProps["onBlur"]>>[0]) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, !editable && styles.inputDisabled, style]}
        />
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.note, styles.error]}>
          {error}
        </Text>
      ) : help ? (
        <Text style={[styles.note, styles.help]}>{help}</Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: 4 },
  label: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    textTransform: 'uppercase',
    color: ink.ink1,
  },
  box: {
    minHeight: height.control,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: surfaces.paper,
    borderWidth: 1,
    borderColor: surfaces.borderStrong,
    borderRadius: radius.control,
    // The ring's keys are always present and only the width changes on focus, as in TextInput.
    outlineWidth: 0,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  boxMultiline: { minHeight: 96, alignItems: 'flex-start' },
  boxDisabled: { backgroundColor: surfaces.tint },
  boxInvalid: { borderColor: palette.tomato, outlineColor: control.focusRingErrorColor },
  boxFocused: { outlineWidth: control.focusRingWidth },
  boxFocusedPine: { borderColor: palette.pine },
  prefix: { fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink2, marginRight: 2 },
  // Font, size and colour are set here too, so an `inputComponent` that is not Mise's TextInput (a masked input) draws the same.
  input: { flex: 1, paddingVertical: 0, paddingHorizontal: 0, fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 },
  inputMultiline: { paddingTop: 10, paddingBottom: 10, textAlignVertical: 'top' },
  inputDisabled: { color: ink.ink2 },
  note: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 18 },
  error: { color: palette.tomato },
  help: { color: ink.ink2 },
});
