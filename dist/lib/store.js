"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStore = createStore;
const react_1 = require("react");
/**
 * A minimal store for the things shown from anywhere by a call (`showToast`,
 * `showActionSheet`): the state, a way to change it, and a hook that re-renders
 * on change. It is here so the package does not need a state library.
 */
function createStore(initial) {
    let state = initial;
    const listeners = new Set();
    return {
        get: () => state,
        set(next) {
            state = typeof next === 'function' ? next(state) : next;
            listeners.forEach((l) => l());
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        /** How many components are subscribed: 0 means nothing is mounted to show the state. */
        get hosts() {
            return listeners.size;
        },
        use: () => (0, react_1.useSyncExternalStore)((l) => {
            listeners.add(l);
            return () => {
                listeners.delete(l);
            };
        }, () => state),
    };
}
