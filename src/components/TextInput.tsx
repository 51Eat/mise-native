import { forwardRef } from 'react';
import { TextInput as RNTextInput, type TextInputProps } from 'react-native';
import { control, fonts } from '../mobile';
import { fontSize, ink } from '../tokens.generated';

/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection. Every default can be overridden by `style` and the colour props.
 */
export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput({ style, ...props }, ref) {
  return (
    <RNTextInput
      ref={ref}
      placeholderTextColor={ink.ink3}
      selectionColor={control.accent}
      {...props}
      style={[{ fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 }, style]}
    />
  );
});
