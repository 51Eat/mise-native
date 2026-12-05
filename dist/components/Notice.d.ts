import type { ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { type Tone } from './Tone';
export interface NoticeProps {
    /** Default 'error'. */
    tone?: Exclude<Tone, 'inert'>;
    /** A heading above the message, for a notice that says more than one line. Drawn in caps. */
    title?: string;
    /** What happened and what to do: "We couldn't save your hours. Nothing was lost — try again in a moment." */
    message?: string;
    children?: ReactNode;
    /** One link-style action, such as TRY AGAIN. */
    action?: {
        label: string;
        onPress: () => void;
    };
    style?: StyleProp<ViewStyle>;
}
/** The edge is 3px and the tint 8%, both from Mise §5. */
export declare const NOTICE_EDGE = 3;
export declare const NOTICE_TINT = 0.08;
export declare function Notice({ tone, title, message, children, action, style }: NoticeProps): import("react").JSX.Element;
