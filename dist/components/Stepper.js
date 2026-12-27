"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stepper = Stepper;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Stepper: a quantity changed one step at a time (a typed quantity is a
// text input). C6 draws none, so it follows the C6 outline button: two square
// buttons around a tabular number.
//
// The buttons are drawn at the 40px control height inside 44px targets (R8.4).
// The target is a real box, not hitSlop, which React Native cuts off at the
// parent's edge.
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
function Stepper({ value, onChange, min = 0, max = Infinity, step = 1, format = String, disabled = false, working = false, accessibilityLabel = 'Quantity', style, testID, }) {
    const lessOff = disabled || value <= min;
    const moreOff = disabled || value >= max;
    const change = (direction) => {
        if (working || (direction > 0 ? moreOff : lessOff))
            return;
        // Rounding drops the float noise of a fractional step (0.1 + 0.2).
        const next = Number((value + direction * step).toFixed(6));
        // Down is not held to `max`: a value left over it (stock fell) comes down one step at a time.
        onChange(direction > 0 ? Math.max(min, Math.min(max, next)) : Math.max(min, next));
    };
    return (
    // One adjustable element to a screen reader: swipe up or down to change it.
    (0, jsx_runtime_1.jsxs)(react_native_1.View, { accessible: true, accessibilityRole: "adjustable", accessibilityLabel: accessibilityLabel, accessibilityValue: { text: format(value) }, accessibilityState: { disabled, busy: working }, accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }], onAccessibilityAction: ({ nativeEvent: { actionName } }) => {
            if (actionName === 'increment')
                change(1);
            if (actionName === 'decrement')
                change(-1);
        }, testID: testID, style: [styles.row, style], children: [(0, jsx_runtime_1.jsx)(StepButton, { icon: "minus", label: "Decrease quantity", off: lessOff, working: working, onPress: () => change(-1), testID: testID && `${testID}-decrease` }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.value, disabled && styles.valueDisabled], children: format(value) }), (0, jsx_runtime_1.jsx)(StepButton, { icon: "plus", label: "Increase quantity", off: moreOff, working: working, onPress: () => change(1), testID: testID && `${testID}-increase` })] }));
}
function StepButton({ icon, label, off, working, onPress, testID, }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = !off && (focusedNow || forced === 'focus');
    const inert = off || working;
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onPress, disabled: inert, onFocus: () => setFocused(true), onBlur: () => setFocused(false), accessibilityRole: "button", accessibilityLabel: label, accessibilityState: { disabled: inert }, 
        // TalkBack reads the adjustable row, not its two buttons. A keyboard still reaches them.
        importantForAccessibility: "no-hide-descendants", testID: testID, style: styles.target, children: ({ pressed }) => ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                styles.face,
                !inert && (pressed || forced === 'pressed') && styles.facePressed,
                off && styles.faceOff,
                focused && styles.ring,
            ], children: (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: icon, size: 16, style: styles.glyph, tintColor: off ? tokens_generated_1.ink.ink3 : tokens_generated_1.ink.ink1 }) })) }));
}
const styles = react_native_1.StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    target: { width: mobile_1.touchTarget, height: mobile_1.touchTarget, alignItems: 'center', justifyContent: 'center' },
    face: {
        width: tokens_generated_1.height.control,
        height: tokens_generated_1.height.control,
        borderRadius: tokens_generated_1.radius.control,
        borderWidth: 1,
        // The outline button's border, not borderControl: web's steppers are outline buttons.
        borderColor: tokens_generated_1.surfaces.borderStrong,
        alignItems: 'center',
        justifyContent: 'center',
    },
    facePressed: { backgroundColor: tokens_generated_1.surfaces.tint },
    faceOff: { borderColor: tokens_generated_1.surfaces.border },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    glyph: { width: 16, height: 16 },
    value: {
        minWidth: 32,
        paddingHorizontal: 4,
        textAlign: 'center',
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.body,
        fontVariant: ['tabular-nums'],
        color: tokens_generated_1.ink.ink1,
    },
    valueDisabled: { color: tokens_generated_1.ink.ink3 },
});
