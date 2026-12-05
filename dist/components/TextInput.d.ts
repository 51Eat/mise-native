import { TextInput as RNTextInput, type TextInputProps } from 'react-native';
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
export declare const TextInput: import("react").ForwardRefExoticComponent<MiseTextInputProps & import("react").RefAttributes<RNTextInput>>;
