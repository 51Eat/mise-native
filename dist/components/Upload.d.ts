import { type StyleProp, type ViewStyle } from 'react-native';
export type UploadVariant = 'cover' | 'roll';
export type UploadStatus = 'empty' | 'uploading' | 'uploaded' | 'error';
export interface UploadProps {
    /** 'cover' is the 170×112 first photo, marked COVER; 'roll' is every 112×112 one after it. Default 'roll'. */
    variant?: UploadVariant;
    /** Default 'uploaded' with a `uri`, 'empty' without. */
    status?: UploadStatus;
    /** The picture: the picked file while it uploads or after it fails, the stored one once uploaded. */
    uri?: string | null;
    /** 0 to 1 while uploading. Leave out when the request reports none: the tile then draws no bar. */
    progress?: number;
    /** The empty tile was pressed: open the picker. */
    onPick: () => void;
    /** The failed tile was pressed: send the same file again. Without it the failed tile is not a button. */
    onRetry?: () => void;
    /** Draws the remove button on an uploaded or failed photo. */
    onRemove?: () => void;
    disabled?: boolean;
    /** The empty tile's words. Default ADD COVER or ADD PHOTO. */
    label?: string;
    /** A line under the empty tile's words, such as "JPG or PNG, up to 8 MB". */
    hint?: string;
    /** Names the photo to a screen reader, such as "Photo 2 of 6". Default "Cover photo" or "Photo". */
    accessibilityLabel?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** C13's tile sizes. */
export declare const UPLOAD_SIZE: {
    readonly cover: {
        readonly width: 170;
        readonly height: 112;
    };
    readonly roll: {
        readonly width: 112;
        readonly height: 112;
    };
};
export declare function Upload({ variant, status: statusProp, uri, progress, onPick, onRetry, onRemove, disabled, label, hint, accessibilityLabel, style, testID, }: UploadProps): import("react").JSX.Element;
