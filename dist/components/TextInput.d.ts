import { TextInput as RNTextInput, type TextInputProps } from 'react-native';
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
 * The ring's style keys are set in every state and only `outlineColor` changes
 * on focus. Adding `borderRadius` and `outline*` at the moment of focus makes
 * React Native on Android swap the EditText's background drawable for a
 * composite one, and the swap re-applies the drawable's default padding over the
 * layout padding: the text jumps sideways. Setting them from the first render does
 * the swap before layout, once.
 */
export declare const TextInput: import("react").ForwardRefExoticComponent<MiseTextInputProps & import("react").RefAttributes<RNTextInput>>;
