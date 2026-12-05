/**
 * A minimal store for the things shown from anywhere by a call (`showToast`,
 * `showActionSheet`): the state, a way to change it, and a hook that re-renders
 * on change. It is here so the package does not need a state library.
 */
export declare function createStore<T>(initial: T): {
    get: () => T;
    set(next: T | ((prev: T) => T)): void;
    subscribe(listener: () => void): () => void;
    /** How many components are subscribed: 0 means nothing is mounted to show the state. */
    readonly hosts: number;
    use: () => T;
};
