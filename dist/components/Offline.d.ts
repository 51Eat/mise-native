import { type StyleProp, type ViewStyle } from 'react-native';
export interface OfflineProps {
    /** What still works and what is stale: "You're offline. Saved spots still work; the map is a few hours stale." */
    message: string;
    /** Adds RETRY. */
    onRetry?: () => void;
    /** The retry is under way: the button reads RETRYING and ignores presses. */
    retrying?: boolean;
    style?: StyleProp<ViewStyle>;
}
export declare function Offline({ message, onRetry, retrying, style }: OfflineProps): import("react").JSX.Element;
