export interface ToastOptions {
    /** One action, such as UNDO. Pressing it dismisses the toast. */
    action?: {
        label: string;
        onPress: () => void;
    };
    /** Milliseconds on screen. Default: 8000 with an action, 2600 without. */
    duration?: number;
    /**
     * Float above the native tab bar. Default true. Pass false on a screen that
     * has no tab bar (a pushed screen, a sheet) so the toast sits near the bottom edge.
     */
    aboveTabBar?: boolean;
    /**
     * Extra space in px above where the toast would otherwise sit (safe area, tab bar
     * and gap already counted). Pass the height of whatever the screen pins to its
     * bottom, such as a sticky "UPDATE RSVP" bar, so the toast never covers a primary
     * action. Default 0; negative values count as 0. Each toast sets its own: a later
     * toast without it goes back to the default.
     */
    bottomOffset?: number;
}
/** Shows a toast. The latest one replaces whatever is showing. Needs <Toast /> mounted. */
export declare function showToast(message: string, options?: ToastOptions): void;
/** Removes the toast now. */
export declare function dismissToast(): void;
export declare function Toast(): import("react").JSX.Element | null;
