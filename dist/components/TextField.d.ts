import { type ComponentType } from 'react';
import { type TextInput as RNTextInput, type TextInputProps } from 'react-native';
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
export declare const TextField: import("react").ForwardRefExoticComponent<TextFieldProps & import("react").RefAttributes<RNTextInput>>;
