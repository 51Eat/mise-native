// Mise toast: confirms that something worked ("Special posted. Live on your
// page."). A stone inverse surface (§1: stone = inverse surfaces, toast), milk
// text, the overlay shadow. Mount <Toast /> once at the root and call
// showToast() from anywhere.
//
// A plain toast stays 2.6s and ignores touches. With an action (UNDO, R14.1) it
// stays 8s and the action is a button on the surface, so it can be pressed.
import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, overlayShadow, tabBarHeight, toastDuration, toastGap } from '../mobile';
import { duration, fontSize, ink, palette, radius } from '../tokens.generated';
import { createStore } from '../lib/store';
import { Button } from './Button';

export interface ToastOptions {
  /** One action, such as UNDO. Pressing it dismisses the toast. */
  action?: { label: string; onPress: () => void };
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

interface ToastState extends ToastOptions {
  message: string | null;
  /** Bumped on every show, so the same message twice restarts the timer. */
  id: number;
}

const toastStore = createStore<ToastState>({ message: null, id: 0 });

/** Shows a toast. The latest one replaces whatever is showing. Needs <Toast /> mounted. */
export function showToast(message: string, options: ToastOptions = {}) {
  toastStore.set((s) => ({ ...options, message, id: s.id + 1 }));
}

/** Removes the toast now. */
export function dismissToast() {
  toastStore.set((s) => ({ message: null, id: s.id }));
}

export function Toast() {
  const { message, id, action, duration: ms, aboveTabBar = true, bottomOffset = 0 } = toastStore.use();
  const { bottom } = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: duration.overlay, useNativeDriver: true }).start();
    const hide = setTimeout(
      () => {
        Animated.timing(opacity, { toValue: 0, duration: duration.overlay, useNativeDriver: true }).start(() => {
          // A newer toast has bumped `id`; leave it alone.
          toastStore.set((s) => (s.id === id ? { message: null, id } : s));
        });
      },
      ms ?? (action ? toastDuration.withAction : toastDuration.plain),
    );
    return () => clearTimeout(hide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!message) return null;
  const floor = bottom + (aboveTabBar ? (Platform.OS === 'ios' ? tabBarHeight.ios : tabBarHeight.android) : 0) + toastGap + Math.max(0, bottomOffset);
  return (
    <Animated.View
      // A plain toast must not eat touches meant for the screen under it.
      pointerEvents={action ? 'box-none' : 'none'}
      accessibilityLiveRegion="polite"
      style={[styles.wrap, { bottom: floor, opacity }]}
    >
      <View style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
        {action ? (
          <Button
            label={action.label}
            variant="textInverse"
            size="compact"
            onPress={() => {
              dismissToast();
              action.onPress();
            }}
          />
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    maxWidth: '92%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: palette.stone,
    borderRadius: radius.card,
    paddingVertical: 12,
    paddingHorizontal: 16,
    ...overlayShadow,
  },
  text: { flexShrink: 1, fontFamily: fonts.body.semiBold, fontSize: fontSize.body, color: ink.inkInvert },
});
