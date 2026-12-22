"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useToastAnchor = useToastAnchor;
exports.showToast = showToast;
exports.dismissToast = dismissToast;
exports.Toast = Toast;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise toast: confirms that something worked ("Special posted. Live on your
// page."). A stone inverse surface (§1: stone = inverse surfaces, toast), milk
// text, the overlay shadow. Mount <Toast /> once at the root and call
// showToast() from anywhere.
//
// A plain toast stays 2.6s and ignores touches. With an action (UNDO, R14.1) it
// stays 8s and the action is a button on the surface, so it can be pressed.
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const store_1 = require("../lib/store");
const Button_1 = require("./Button");
const Icon_1 = require("./Icon");
const toastAnchors = new Map();
/**
 * Registers a view as a toast anchor while the calling component is mounted. Attach the returned ref
 * to the view a toast must stay above:
 *
 *   const barRef = useToastAnchor('event-cta');
 *   <View ref={barRef}>…sticky bar…</View>
 *   showToast('You're going', { anchor: 'event-cta' });
 */
function useToastAnchor(key) {
    const ref = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        toastAnchors.set(key, ref);
        return () => {
            if (toastAnchors.get(key) === ref)
                toastAnchors.delete(key);
        };
    }, [key]);
    return ref;
}
const toastStore = (0, store_1.createStore)({ message: null, id: 0 });
/** Shows a toast. The latest one replaces whatever is showing. Needs <Toast /> mounted. */
function showToast(message, options = {}) {
    toastStore.set((s) => ({ ...options, message, id: s.id + 1 }));
}
/** Removes the toast now. */
function dismissToast() {
    toastStore.set((s) => ({ message: null, id: s.id }));
}
function Toast() {
    const { message, id, success, action, duration: ms, aboveTabBar = true, bottomOffset = 0, anchor } = toastStore.use();
    const { bottom } = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    const opacity = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    const wrapRef = (0, react_1.useRef)(null);
    // Where the measured anchor put this toast, for the toast with this id only.
    const [placed, setPlaced] = (0, react_1.useState)(null);
    const extra = Math.max(0, bottomOffset);
    const floor = bottom + (aboveTabBar ? (react_native_1.Platform.OS === 'ios' ? mobile_1.tabBarHeight.ios : mobile_1.tabBarHeight.android) : 0) + mobile_1.toastGap + extra;
    (0, react_1.useEffect)(() => {
        if (!message)
            return;
        opacity.setValue(0);
        let hide;
        let guard;
        let live = true;
        const show = () => {
            if (!live)
                return;
            react_native_1.Animated.timing(opacity, { toValue: 1, duration: tokens_generated_1.duration.overlay, useNativeDriver: true }).start();
            hide = setTimeout(() => {
                react_native_1.Animated.timing(opacity, { toValue: 0, duration: tokens_generated_1.duration.overlay, useNativeDriver: true }).start(() => {
                    // A newer toast has bumped `id`; leave it alone.
                    toastStore.set((s) => (s.id === id ? { message: null, id } : s));
                });
            }, ms ?? (action ? mobile_1.toastDuration.withAction : mobile_1.toastDuration.plain));
        };
        const anchorView = anchor ? toastAnchors.get(anchor)?.current : null;
        const self = wrapRef.current;
        if (!anchorView || !self) {
            show();
        }
        else {
            let settled = false;
            const settle = (placedBottom) => {
                if (settled || !live)
                    return;
                settled = true;
                clearTimeout(guard);
                if (placedBottom !== null)
                    setPlaced({ id, bottom: placedBottom });
                show();
            };
            guard = setTimeout(() => settle(null), mobile_1.toastAnchorTimeout);
            // The toast is drawn once at the default position and measured there; its bottom is then moved
            // by how far it is from the target, so nothing assumes how the root view lines up with the window.
            self.measureInWindow((_x, y, _w, h) => {
                anchorView.measureInWindow((_ax, anchorTop) => {
                    const target = anchorTop - mobile_1.toastAnchorGap - extra;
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
    if (!message)
        return null;
    return ((0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { ref: wrapRef, testID: "mise-toast", 
        // A plain toast must not eat touches meant for the screen under it.
        pointerEvents: action ? 'box-none' : 'none', accessibilityLiveRegion: "polite", style: [styles.wrap, { bottom: placed?.id === id ? placed.bottom : floor, opacity }], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.toast, children: [success ? (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "checkmark", style: styles.check, tintColor: tokens_generated_1.palette.fleece }) : null, (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.text, children: message }), action ? ((0, jsx_runtime_1.jsx)(Button_1.Button, { label: action.label, variant: "textInverse", size: "compact", onPress: () => {
                        dismissToast();
                        action.onPress();
                    } })) : null] }) }));
}
const styles = react_native_1.StyleSheet.create({
    wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    toast: {
        maxWidth: '92%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: tokens_generated_1.palette.stone,
        borderRadius: tokens_generated_1.radius.card,
        paddingVertical: 12,
        paddingHorizontal: 16,
        ...mobile_1.overlayShadow,
    },
    // 12px to the message: this margin and the surface's 8px gap.
    check: { width: 17, height: 17, marginRight: 4 },
    text: { flexShrink: 1, fontFamily: mobile_1.fonts.body.semiBold, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.inkInvert },
});
