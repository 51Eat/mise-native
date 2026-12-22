import { type StyleProp, type ViewStyle } from 'react-native';
export type MetricTileProps = {
    /** What is counted: "Profile views". Drawn in capitals whatever case it is written in. */
    label: string;
    /** A number is a count and gets its commas here; a string, such as "$1,240.00", is drawn as written. */
    value: number | string;
    /** A plain line for a tile with no delta: "Last 24 hours". */
    hint?: string;
    /** Loading: the label stays, and the value and the line under it become skeleton bars. The line's bar needs a `delta` or `hint` to be passed. */
    working?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
} & ({
    /** Percent change: 12 is up 12%, -3 is down 3%, 0 is flat. Leave it out when there is nothing to compare. */
    delta?: number;
    /** The period the delta is measured against: "vs last week". Drawn only beside a delta. */
    comparison: string;
} | {
    delta?: never;
    comparison?: never;
});
export declare function MetricTile({ label, value, delta, comparison, hint, working, style, testID }: MetricTileProps): import("react").JSX.Element;
