import { TextInput as RNTextInput, type TextInputProps } from 'react-native';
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
export declare const TextInput: import("react").ForwardRefExoticComponent<MiseTextInputProps & import("react").RefAttributes<RNTextInput>>;
