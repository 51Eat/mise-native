import { type StyleProp, type ViewStyle } from 'react-native';
export interface StepperProps {
    value: number;
    /** Called with the value one step away. An increase lands within `min` and `max`; a decrease stops at `min` but can stay above `max`. */
    onChange: (value: number) => void;
    /** The − button is off at or under this. */
    min?: number;
    /** The + button is off at or over this. */
    max?: number;
    step?: number;
    /** How the value is shown and read out, such as `1.5 lb`. */
    format?: (value: number) => string;
    /** Last resort (R19.2): both buttons off. */
    disabled?: boolean;
    /** A change is being saved: the stepper looks as it did and ignores changes (R19.1). */
    working?: boolean;
    /** What is being counted, such as "Loaves quantity". */
    accessibilityLabel?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function Stepper({ value, onChange, min, max, step, format, disabled, working, accessibilityLabel, style, testID, }: StepperProps): import("react").JSX.Element;
