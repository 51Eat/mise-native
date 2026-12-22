import { type RefObject } from 'react';
import { View } from 'react-native';
export interface ToastOptions {
    /** Draws a check before the message, to say something worked. Default false. */
    success?: boolean;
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
    /**
     * The key of a view registered with `useToastAnchor`, usually a bar the screen pins to its
     * bottom (a sticky "UPDATE RSVP" bar). The toast's bottom edge is then placed 8dp above that
     * view's top edge, from its measured position in the window, the same on iOS and Android;
     * `aboveTabBar` and the safe area no longer matter, and `bottomOffset` still adds extra space
     * above that. The toast waits for the measurement (at most 250ms) before it fades in. If no
     * view is registered under the key, or it cannot be measured, the toast sits at the
     * default position. A key, not a ref, so it can travel in a route param to the screen that shows the toast.
     */
    anchor?: string;
}
/**
 * Registers a view as a toast anchor while the calling component is mounted. Attach the returned ref
 * to the view a toast must stay above:
 *
 *   const barRef = useToastAnchor('event-cta');
 *   <View ref={barRef}>…sticky bar…</View>
 *   showToast('You're going', { anchor: 'event-cta' });
 */
export declare function useToastAnchor(key: string): RefObject<View | null>;
/** Shows a toast. The latest one replaces whatever is showing. Needs <Toast /> mounted. */
export declare function showToast(message: string, options?: ToastOptions): void;
/** Removes the toast now. */
export declare function dismissToast(): void;
export declare function Toast(): import("react").JSX.Element | null;
