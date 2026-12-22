// Mise toast: confirms that something worked ("Special posted. Live on your
// page."). A stone inverse surface (§1: stone = inverse surfaces, toast), milk
// text, the overlay shadow. Mount <Toast /> once at the root and call
// showToast() from anywhere.
//
// A plain toast stays 2.6s and ignores touches. With an action (UNDO, R14.1) it
// stays 8s and the action is a button on the surface, so it can be pressed.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, overlayShadow, tabBarHeight, toastAnchorGap, toastAnchorTimeout, toastDuration, toastGap } from '../mobile';
import { duration, fontSize, ink, palette, radius } from '../tokens.generated';
import { createStore } from '../lib/store';
import { Button } from './Button';
import { Icon } from './Icon';

export interface ToastOptions {
  /** Draws a check before the message, to say something worked. Default false. */
  success?: boolean;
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

const toastAnchors = new Map<string, RefObject<View | null>>();

/**
 * Registers a view as a toast anchor while the calling component is mounted. Attach the returned ref
 * to the view a toast must stay above:
 *
 *   const barRef = useToastAnchor('event-cta');
 *   <View ref={barRef}>…sticky bar…</View>
 *   showToast('You're going', { anchor: 'event-cta' });
 */
export function useToastAnchor(key: string): RefObject<View | null> {
  const ref = useRef<View>(null);
  useEffect(() => {
    toastAnchors.set(key, ref);
    return () => {
      if (toastAnchors.get(key) === ref) toastAnchors.delete(key);
    };
  }, [key]);
  return ref;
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
  const { message, id, success, action, duration: ms, aboveTabBar = true, bottomOffset = 0, anchor } = toastStore.use();
  const { bottom } = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const wrapRef = useRef<View>(null);
  // Where the measured anchor put this toast, for the toast with this id only.
  const [placed, setPlaced] = useState<{ id: number; bottom: number } | null>(null);
  const extra = Math.max(0, bottomOffset);
  const floor = bottom + (aboveTabBar ? (Platform.OS === 'ios' ? tabBarHeight.ios : tabBarHeight.android) : 0) + toastGap + extra;

  useEffect(() => {
    if (!message) return;
    opacity.setValue(0);
    let hide: ReturnType<typeof setTimeout> | undefined;
    let guard: ReturnType<typeof setTimeout> | undefined;
    let live = true;

    const show = () => {
      if (!live) return;
      Animated.timing(opacity, { toValue: 1, duration: duration.overlay, useNativeDriver: true }).start();
      hide = setTimeout(
        () => {
          Animated.timing(opacity, { toValue: 0, duration: duration.overlay, useNativeDriver: true }).start(() => {
            // A newer toast has bumped `id`; leave it alone.
            toastStore.set((s) => (s.id === id ? { message: null, id } : s));
          });
        },
        ms ?? (action ? toastDuration.withAction : toastDuration.plain),
      );
    };

    const anchorView = anchor ? toastAnchors.get(anchor)?.current : null;
    const self = wrapRef.current;
    if (!anchorView || !self) {
      show();
    } else {
      let settled = false;
      const settle = (placedBottom: number | null) => {
        if (settled || !live) return;
        settled = true;
        clearTimeout(guard);
        if (placedBottom !== null) setPlaced({ id, bottom: placedBottom });
        show();
      };
      guard = setTimeout(() => settle(null), toastAnchorTimeout);
      // The toast is drawn once at the default position and measured there; its bottom is then moved
      // by how far it is from the target, so nothing assumes how the root view lines up with the window.
      self.measureInWindow((_x, y, _w, h) => {
        anchorView.measureInWindow((_ax, anchorTop) => {
          const target = anchorTop - toastAnchorGap - extra;
          settle(Math.max(0, floor + (y + h - target)));
        });
      });
    }
    return () => {
      live = false;
      clearTimeout(hide);
      clearTimeout(guard);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!message) return null;
  return (
    <Animated.View
      ref={wrapRef}
      testID="mise-toast"
      // A plain toast must not eat touches meant for the screen under it.
      pointerEvents={action ? 'box-none' : 'none'}
      accessibilityLiveRegion="polite"
      style={[styles.wrap, { bottom: placed?.id === id ? placed.bottom : floor, opacity }]}
    >
      <View style={styles.toast}>
        {success ? <Icon name="checkmark" style={styles.check} tintColor={palette.fleece} /> : null}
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
  // 12px to the message: this margin and the surface's 8px gap.
  check: { width: 17, height: 17, marginRight: 4 },
  text: { flexShrink: 1, fontFamily: fonts.body.semiBold, fontSize: fontSize.body, color: ink.inkInvert },
});
