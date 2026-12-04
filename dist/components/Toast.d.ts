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
}
/** Shows a toast. The latest one replaces whatever is showing. Needs <Toast /> mounted. */
export declare function showToast(message: string, options?: ToastOptions): void;
/** Removes the toast now. */
export declare function dismissToast(): void;
export declare function Toast(): import("react").JSX.Element | null;
