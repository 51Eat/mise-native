// Mise Field (§5): label in caps above, the 40px control, help or error 14px
// below, focus is the pine ring. Errors name the fix, not the failure
// (R14.2/R20): write "Enter a price like 4.50", not "Invalid price".
import { forwardRef } from 'react';
import { StyleSheet, Text, View, type TextInput as RNTextInput } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, ink, palette } from '../tokens.generated';
import { TextInput, type MiseTextInputProps } from './TextInput';

export interface TextFieldProps extends Omit<MiseTextInputProps, 'invalid'> {
  label: string;
  /** What is wrong and how to fix it. Turns the border tomato. */
  error?: string | null;
  /** One line under the control, in meta size. Hidden while there is an error. */
  help?: string;
}

/** A labelled TextInput: the box, its states and its variants are TextInput's. */
export const TextField = forwardRef<RNTextInput, TextFieldProps>(function TextField(
  { label, error, help, accessibilityLabel, ...props },
  ref,
) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput ref={ref} {...props} invalid={!!error} accessibilityLabel={accessibilityLabel ?? label} />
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
  note: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 18 },
  error: { color: palette.tomato },
  help: { color: ink.ink2 },
});
