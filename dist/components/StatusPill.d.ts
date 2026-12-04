import { type StyleProp, type ViewStyle } from 'react-native';
import { type Tone } from './Tone';
export interface StatusPillProps {
    /** The word: Open, Closed, Closing in 30 min, Draft, New, Needs price. */
    label: string;
    tone: Tone;
    style?: StyleProp<ViewStyle>;
}
export declare function StatusPill({ label, tone, style }: StatusPillProps): import("react").JSX.Element;
