export interface ActionSheetAction {
    label: string;
    onPress: () => void;
    /** Drawn in tomato (R1: destructive confirm). */
    destructive?: boolean;
}
export interface ActionSheetOptions {
    title?: string;
    message?: string;
    actions: ActionSheetAction[];
    /** Default 'Cancel'. */
    cancelLabel?: string;
}
export declare function showActionSheet(options: ActionSheetOptions): void;
export declare function dismissActionSheet(): void;
/** Draws the sheet on Android. Mounted once at the root; draws nothing on iOS. */
export declare function ActionSheetHost(): import("react").JSX.Element | null;
