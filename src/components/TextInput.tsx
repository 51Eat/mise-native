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
  /** The field has an error: the focus ring is tomato, not pine, so it does not cover the error border (error wins over focus). */
  invalid?: boolean;
}

/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection and the pine focus ring. Every default can be overridden by `style`
 * and the colour props.
 *
 * The ring's style keys are set in every state and only `outlineWidth` changes
 * on focus (0 at rest, 3 focused). The colour is chosen by `invalid` and does not
 * change on focus. Two Android facts drive this (React Native 0.83, read from its
 * source, not yet confirmed on a device):
 *  - Adding `borderRadius` and `outline*` only at the moment of focus makes React
 *    Native swap the EditText's background for a composite drawable, which
 *    re-applies the drawable's default padding over the layout padding: the text
 *    jumps sideways. Set from the first render, the swap happens once, before layout.
 *  - Changing only `outlineColor` (transparent to pine) did not draw the ring on
 *    Android. A width change from 0 is the transition that is known to draw.
 */
export const TextInput = forwardRef<RNTextInput, MiseTextInputProps>(function TextInput(
  { style, focusRing = true, invalid = false, onFocus, onBlur, ...props },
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
        focusRing && {
          borderRadius: radius.control,
          outlineWidth: focused ? control.focusRingWidth : 0,
          outlineColor: invalid ? control.focusRingErrorColor : control.focusRingColor,
          outlineStyle: 'solid',
          // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
          outlineOffset: -control.focusRingWidth,
        },
        style,
      ]}
    />
  );
});
