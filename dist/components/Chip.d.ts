import { type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
/**
 * - `toggle`: one of several that can be on together. A checkbox to a screen reader.
 * - `choice`: one of a set where only one is on, such as All, Bread, Pastry. A radio button.
 * - `menu`: opens a list to pick from; draws a chevron. Selected once something is picked.
 * - `remove`: an applied filter; draws an × and is always selected. Pressing it takes the filter off.
 */
export type ChipVariant = 'toggle' | 'choice' | 'menu' | 'remove';
export interface ChipProps {
    /** Drawn in capitals whatever case it is written in. */
    label: string;
    /** The chip holds no state: the caller flips `selected`, opens its list or drops the filter. */
    onPress: () => void;
    variant?: ChipVariant;
    /** Ignored by `remove`. */
    selected?: boolean;
    /** A number after the label: how many are picked, or how many results match. 0 draws nothing. */
    count?: number;
    /**
     * Leading icon: an SF Symbol name, or a function that draws the app's own
     * glyph (a Font Awesome category icon) in the label's colour and size.
     */
    icon?: string | ((props: {
        color: string;
        size: number;
    }) => ReactNode);
    disabled?: boolean;
    /** Replaces the spoken name, which is the label and count, or "Remove {label} filter". */
    accessibilityLabel?: string;
    accessibilityHint?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function Chip({ label, onPress, variant, selected, count, icon, disabled, accessibilityLabel, accessibilityHint, style, testID, }: ChipProps): import("react").JSX.Element;
