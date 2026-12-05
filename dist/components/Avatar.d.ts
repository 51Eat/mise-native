import { type StyleProp, type ViewStyle } from 'react-native';
import { palette } from '../tokens.generated';
export interface AvatarProps {
    uri?: string | null;
    /** Drawn as initials when there is no picture. */
    name?: string | null;
    /** The palette colour whose 20% tint sits behind the initials, normally the category's. Default 'fleece'. */
    tint?: keyof typeof palette;
    /** Diameter, or side. Default 46. */
    size?: number;
    /** 'circle' for people, 'square' (radius.surface) for a business logo. Default 'circle'. */
    shape?: 'circle' | 'square';
    /** Drawn when there is neither a picture nor a name. */
    fallbackIcon?: string;
    style?: StyleProp<ViewStyle>;
}
/** The first letter of the first two words, capitalised: "Troy Farm Stand" → "TF". */
export declare function initialsOf(name: string | null | undefined): string;
export declare const AVATAR_TINT = 0.2;
export declare function Avatar({ uri, name, tint, size, shape, fallbackIcon, style }: AvatarProps): import("react").JSX.Element;
