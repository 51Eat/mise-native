import { forwardRef, useState } from 'react';
import { Platform, StyleSheet, TextInput as RNTextInput, View, type TextInputProps } from 'react-native';
import { control, fonts } from '../mobile';
import { useForcedState } from '../lib/forcedState';
import { growsInParent, splitLayoutStyle } from '../lib/layoutStyle';
import { fontSize, ink, radius } from '../tokens.generated';

export interface MiseTextInputProps extends TextInputProps {
  /**
   * Draw the 3px focus ring (R8.3, R19.3) when focused. Default true.
   * The ring is drawn inside the input's own bounds, so a parent with
   * `overflow: hidden` cannot clip it. TextField turns it off because it rings its own box.
   */
  focusRing?: boolean;
  /** The field has an error: the focus ring is tomato, not pine, so it does not cover the error border (error wins over focus). */
  invalid?: boolean;
}

/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection and the pine focus ring (full-strength, 3px, inset; tomato when `invalid`). Every default can be overridden by `style`
 * and the colour props.
 *
 * The focus ring is drawn two ways, because React Native 0.83 draws `outline*`
 * on an Android EditText not at all (confirmed on device), but draws it on iOS:
 *  - iOS: `outline*` on the input, inset by its own width. Every ring key is
 *    present in every state and only `outlineWidth` changes on focus, 0 to 3.
 *  - Android: the input sits in a wrapper with an overlay View over it, drawn
 *    only while focused (`borderWidth: 3`, pointerEvents none). The overlay is
 *    drawn on top, so it stays inset and an `overflow: hidden` parent cannot
 *    clip it. The wrapper takes the keys of `style` that place a box in its
 *    parent (margins, flex, alignSelf, position and offsets, width, min and max
 *    width, zIndex); the input keeps the rest, height included. When the wrapper
 *    grows in its parent (`flex`, `flexGrow` or `flexBasis`) the input gets `flex: 1`,
 *    so it fills the wrapper: a multiline note with `flex: 1` still fills its column. The ref, props
 *    and `style` a caller passes (`onLayout` included) are the same on both platforms. The overlay
 *    is placed from the input's own `onLayout` frame, not the wrapper's, so it covers the input's box exactly. The EditText gets no
 *    `borderRadius` or `outline*` of its own on Android: those keys are what
 *    made React Native swap its background drawable at focus and shift the text.
 */
export const TextInput = forwardRef<RNTextInput, MiseTextInputProps>(function TextInput(
  { style, focusRing = true, invalid = false, onFocus, onBlur, onLayout, ...props },
  ref,
) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  // The input's own frame inside the wrapper (Android), so the overlay covers exactly the input's box.
  const [frame, setFrame] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const ringColor = invalid ? control.focusRingInsetErrorColor : control.focusRingInsetColor;
  const base = { fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 };

  const input = (inputStyle: unknown) => (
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
      onLayout={(e) => {
        if (focusRing && Platform.OS === 'android') {
          const { x, y, width, height } = e.nativeEvent.layout;
          setFrame((f) => (f && f.x === x && f.y === y && f.width === width && f.height === height ? f : { x, y, width, height }));
        }
        onLayout?.(e);
      }}
      style={inputStyle as TextInputProps['style']}
    />
  );

  if (focusRing && Platform.OS === 'android') {
    const { outer, inner } = splitLayoutStyle(style);
    return (
      <View style={outer}>
        {input([base, inner, growsInParent(outer) && { flex: 1 }])}
        {focused ? (
          <View
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no"
            style={[
              // Before the first layout the whole wrapper; after it the input's own rounded frame. The wrapper and the
              // input round to pixels separately, so the wrapper can end a pixel row short of the input's bottom border.
              frame ? { position: 'absolute', left: frame.x, top: frame.y, width: frame.width, height: frame.height } : StyleSheet.absoluteFill,
              { borderWidth: control.focusRingWidth, borderColor: ringColor, borderRadius: inner.borderRadius ?? radius.control },
            ]}
          />
        ) : null}
      </View>
    );
  }

  return input([
    base,
    focusRing && {
      borderRadius: radius.control,
      outlineWidth: focused ? control.focusRingWidth : 0,
      outlineColor: ringColor,
      outlineStyle: 'solid',
      // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
      outlineOffset: -control.focusRingWidth,
    },
    style,
  ]);
});
