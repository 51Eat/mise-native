import { type TextInput as RNTextInput } from 'react-native';
import { type MiseTextInputProps } from './TextInput';
export interface TextFieldProps extends Omit<MiseTextInputProps, 'invalid'> {
    label: string;
    /** What is wrong and how to fix it. Turns the border tomato. */
    error?: string | null;
    /** One line under the control, in meta size. Hidden while there is an error. */
    help?: string;
}
/** A labelled TextInput: the box, its states and its variants are TextInput's. */
export declare const TextField: import("react").ForwardRefExoticComponent<TextFieldProps & import("react").RefAttributes<RNTextInput>>;
