import { type ImageStyle, type StyleProp } from 'react-native';
import { type AndroidSymbol } from 'expo-symbols';
/** The Material Symbol drawn on Android for an SF Symbol name, if it has one. */
export declare function materialSymbol(sfName: string): AndroidSymbol | undefined;
/** Every SF Symbol name that has an Android counterpart. */
export declare const iconNames: readonly string[];
export interface IconProps {
    /** An SF Symbol name, such as "plus". */
    name: string;
    style?: StyleProp<ImageStyle>;
    tintColor?: string;
    /** Point size. On iOS this draws the symbol at that size instead of fitting it to `style`. */
    size?: number;
    /** Material Symbol drawn on Android when `name` has no mapping. */
    fallback?: AndroidSymbol;
}
/** An SF Symbol on iOS; on Android, its Material Symbol counterpart, or nothing if it has none. */
export declare function Icon({ name, style, tintColor, size, fallback }: IconProps): import("react").JSX.Element;
