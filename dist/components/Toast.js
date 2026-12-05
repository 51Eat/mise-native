"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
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
    const { message, id, action, duration: ms, aboveTabBar = true, bottomOffset = 0 } = toastStore.use();
    const { bottom } = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    const opacity = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    (0, react_1.useEffect)(() => {
        if (!message)
            return;
        opacity.setValue(0);
        react_native_1.Animated.timing(opacity, { toValue: 1, duration: tokens_generated_1.duration.overlay, useNativeDriver: true }).start();
        const hide = setTimeout(() => {
            react_native_1.Animated.timing(opacity, { toValue: 0, duration: tokens_generated_1.duration.overlay, useNativeDriver: true }).start(() => {
                // A newer toast has bumped `id`; leave it alone.
                toastStore.set((s) => (s.id === id ? { message: null, id } : s));
            });
        }, ms ?? (action ? mobile_1.toastDuration.withAction : mobile_1.toastDuration.plain));
        return () => clearTimeout(hide);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);
    if (!message)
        return null;
    const floor = bottom + (aboveTabBar ? (react_native_1.Platform.OS === 'ios' ? mobile_1.tabBarHeight.ios : mobile_1.tabBarHeight.android) : 0) + mobile_1.toastGap + Math.max(0, bottomOffset);
    return ((0, jsx_runtime_1.jsx)(react_native_1.Animated.View
    // A plain toast must not eat touches meant for the screen under it.
    , { 
        // A plain toast must not eat touches meant for the screen under it.
        pointerEvents: action ? 'box-none' : 'none', accessibilityLiveRegion: "polite", style: [styles.wrap, { bottom: floor, opacity }], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.toast, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.text, children: message }), action ? ((0, jsx_runtime_1.jsx)(Button_1.Button, { label: action.label, variant: "textInverse", size: "compact", onPress: () => {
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
    text: { flexShrink: 1, fontFamily: mobile_1.fonts.body.semiBold, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.inkInvert },
});
