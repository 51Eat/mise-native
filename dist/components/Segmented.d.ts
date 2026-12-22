import { type StyleProp, type ViewStyle } from 'react-native';
export interface SegmentedOption<T extends string = string> {
    id: T;
    /** A short word. Drawn in capitals whatever case it is written in. */
    label: string;
    /** Drawn in a cider pill after the label, 0 included. Leave it out for no pill. */
    count?: number;
}
export interface SegmentedProps<T extends string = string> {
    /** Two to four. Past that, use the platform's picker. */
    options: SegmentedOption<T>[];
    /** The `id` of the view being shown. */
    value: T;
    /** Called with another option's `id`; pressing the current one does nothing. */
    onChange: (id: T) => void;
    /** Last resort (R19.2): the whole control fades and ignores presses. */
    disabled?: boolean;
    /** Stretch to the parent's width, sharing the spare room. Default false: as wide as its labels. */
    fullWidth?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function Segmented<T extends string = string>({ options, value, onChange, disabled, fullWidth, style, testID, }: SegmentedProps<T>): import("react").JSX.Element;
