/**
 * A C9 state a story can force on the controls under it, because a screenshot
 * can't hold a finger down and touch screens have no keyboard focus. Only the
 * workbench sets it; it is not exported from the package, so apps always get null.
 */
export type ForcedState = 'pressed' | 'focus';
export declare const ForcedStateContext: import("react").Context<ForcedState | null>;
export declare function useForcedState(): ForcedState | null;
