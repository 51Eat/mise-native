import { forwardRef, useState } from 'react';
import { TextInput as RNTextInput, type TextInputProps } from 'react-native';
import { control, fonts } from '../mobile';
import { fontSize, ink, radius } from '../tokens.generated';

export interface MiseTextInputProps extends TextInputProps {
  /**
   * Draw the 3px pine focus ring (R8.3, R19.3) when focused. Default true.
   * The ring is drawn inset, so a parent with `overflow: hidden` cannot clip it.
   * TextField turns it off because it rings its own box.
   */
  focusRing?: boolean;
}

/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection and the pine focus ring. Every default can be overridden by `style`
 * and the colour props.
 */
export const TextInput = forwardRef<RNTextInput, MiseTextInputProps>(function TextInput(
  { style, focusRing = true, onFocus, onBlur, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  return (
    <RNTextInput
      ref={ref}
      placeholderTextColor={ink.ink3}
      selectionColor={control.accent}
      {...props}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        { fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 },
        focusRing && focused && {
          borderRadius: radius.control,
          outlineWidth: control.focusRingWidth,
          outlineColor: control.focusRingColor,
          outlineStyle: 'solid',
          // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
          outlineOffset: -control.focusRingWidth,
        },
        style,
      ]}
    />
  );
});
