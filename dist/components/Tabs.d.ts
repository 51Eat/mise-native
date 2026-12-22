import { type StyleProp, type ViewStyle } from 'react-native';
export interface TabItem<Id extends string = string> {
    id: Id;
    /** Drawn in capitals whatever case it is written in. */
    label: string;
    /** A pill after the label, with a comma from four digits. Leave it out for no pill. */
    count?: number;
    disabled?: boolean;
}
export interface TabsProps<Id extends string = string> {
    tabs: readonly TabItem<Id>[];
    currentId: Id;
    onSelect: (id: Id) => void;
    /**
     * The space before the first tab and after the last, inside the scrolling row,
     * so the labels line up with the screen's content while the hairline runs edge
     * to edge. Default 16. Under 9 the first tab's focus ring is clipped.
     */
    inset?: number;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function Tabs<Id extends string = string>({ tabs, currentId, onSelect, inset, style, testID }: TabsProps<Id>): import("react").JSX.Element;
