import { type StyleProp, type ViewStyle } from 'react-native';
export interface CheckboxProps {
    /** What is being chosen or agreed to. Part of the press target; wraps as long as it needs. */
    label: string;
    checked: boolean;
    /** Called with the value the box should take. */
    onChange: (checked: boolean) => void;
    /** What is wrong and how to fix it. Turns the box tomato. */
    error?: string | null;
    /** Last resort (R19.2): prefer an enabled box and say what is missing with `error`. */
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function Checkbox({ label, checked, onChange, error, disabled, style, testID }: CheckboxProps): import("react").JSX.Element;
