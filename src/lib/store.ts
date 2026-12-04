import { useSyncExternalStore } from 'react';

/**
 * A minimal store for the things shown from anywhere by a call (`showToast`,
 * `showActionSheet`): the state, a way to change it, and a hook that re-renders
 * on change. It is here so the package does not need a state library.
 */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next: T | ((prev: T) => T)) {
      state = typeof next === 'function' ? (next as (prev: T) => T)(state) : next;
      listeners.forEach((l) => l());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** How many components are subscribed: 0 means nothing is mounted to show the state. */
    get hosts() {
      return listeners.size;
    },
    use: () => useSyncExternalStore(
      (l) => {
        listeners.add(l);
        return () => {
          listeners.delete(l);
        };
      },
      () => state,
    ),
  };
}
