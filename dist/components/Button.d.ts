import { type StyleProp, type ViewStyle } from 'react-native';
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'textDanger' | 'textInverse';
export type ButtonSize = 'default' | 'compact';
export type ButtonState = 'rest' | 'pressed' | 'disabled' | 'working';
export interface ButtonProps {
    /** A caps verb: SAVE, PUBLISH. Drawn in capitals whatever case it is written in. */
    label: string;
    onPress: () => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Last resort (R19.2): prefer an enabled button that says what is missing when pressed. */
    disabled?: boolean;
    /** The work is under way: the button keeps its colours and its label, and ignores presses (R19.1). */
    working?: boolean;
    /** Shown instead of `label` while working: PUBLISH → PUBLISHING. The button keeps the wider label's width. */
    workingLabel?: string;
    /** Stretch to the parent's width. Default false: the button is as wide as its label. */
    fullWidth?: boolean;
    accessibilityLabel?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
type Appearance = {
    backgroundColor: string;
    borderColor: string;
    labelColor: string;
    opacity: number;
};
/** What each variant draws in each state. Focus adds a ring and changes none of these. */
export declare function buttonAppearance(variant: ButtonVariant, state: ButtonState): Appearance;
export declare function Button({ label, onPress, variant, size, disabled, working, workingLabel, fullWidth, accessibilityLabel, style, testID, }: ButtonProps): import("react").JSX.Element;
export {};
