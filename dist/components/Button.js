"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buttonAppearance = buttonAppearance;
exports.Button = Button;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Button (§5): one primary (tomato), secondary solid (stone), outline,
// text-danger; 40px tall, 32px compact; the label is a caps verb. Plus a
// neutral `text` variant, because the apps' ghost button has no Mise name.
//
// Strict Mise geometry (decision 2 of 51EAT-430): radius.control, labels 11px caps at
// .12em. The visual height stays 40 or 32; hitSlop grows the touch target to 44.
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const CLEAR = 'rgba(0, 0, 0, 0)';
/** What each variant draws in each state. Focus adds a ring and changes none of these. */
function buttonAppearance(variant, state) {
    const { tomato, stone, milk, fleece } = tokens_generated_1.palette;
    if (state === 'disabled') {
        switch (variant) {
            // Still the action, but faded and plainly unavailable (R24.11 follow-up).
            case 'primary':
                return { backgroundColor: mobile_1.control.disabledPrimary, borderColor: CLEAR, labelColor: milk, opacity: 1 };
            case 'secondary':
                return { backgroundColor: fleece, borderColor: CLEAR, labelColor: stone, opacity: 1 };
            case 'outline':
                return { backgroundColor: CLEAR, borderColor: tokens_generated_1.surfaces.border, labelColor: tokens_generated_1.ink.ink3, opacity: 1 };
            case 'textInverse':
                return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: milk, opacity: 0.4 };
            default:
                return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: tokens_generated_1.ink.ink3, opacity: 1 };
        }
    }
    const pressed = state === 'pressed';
    switch (variant) {
        case 'primary':
            return { backgroundColor: pressed ? tokens_generated_1.derived.tomatoHover : tomato, borderColor: CLEAR, labelColor: milk, opacity: 1 };
        case 'secondary':
            return { backgroundColor: stone, borderColor: CLEAR, labelColor: milk, opacity: pressed ? 0.85 : 1 };
        case 'outline':
            return { backgroundColor: pressed ? tokens_generated_1.surfaces.tint : CLEAR, borderColor: tokens_generated_1.surfaces.borderStrong, labelColor: stone, opacity: 1 };
        case 'text':
            return { backgroundColor: pressed ? tokens_generated_1.surfaces.tint : CLEAR, borderColor: CLEAR, labelColor: stone, opacity: 1 };
        case 'textDanger':
            return { backgroundColor: pressed ? tokens_generated_1.surfaces.tint : CLEAR, borderColor: CLEAR, labelColor: tomato, opacity: 1 };
        // For an inverse (stone) surface such as a toast: a milk label that dims while pressed.
        case 'textInverse':
            return { backgroundColor: CLEAR, borderColor: CLEAR, labelColor: milk, opacity: pressed ? 0.7 : 1 };
    }
}
function Button({ label, onPress, variant = 'primary', size = 'default', disabled = false, working = false, workingLabel, fullWidth = false, accessibilityLabel, style, testID, }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = focusedNow || forced === 'focus';
    const compact = size === 'compact';
    const shown = working && workingLabel ? workingLabel : label;
    const widest = workingLabel && workingLabel.length > label.length ? workingLabel : label;
    const inert = disabled || working;
    const primary = variant === 'primary';
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onPress, disabled: inert, onFocus: () => setFocused(true), onBlur: () => setFocused(false), hitSlop: compact ? mobile_1.hitSlop.controlSm : mobile_1.hitSlop.control, accessibilityRole: "button", accessibilityLabel: accessibilityLabel ?? shown, accessibilityState: { disabled: inert, busy: working }, testID: testID, style: ({ pressed }) => {
            const a = buttonAppearance(variant, disabled ? 'disabled' : working ? 'working' : pressed || forced === 'pressed' ? 'pressed' : 'rest');
            return [
                styles.base,
                compact ? styles.compact : styles.default,
                variant === 'outline' && styles.outline,
                {
                    backgroundColor: a.backgroundColor,
                    borderColor: a.borderColor,
                    opacity: a.opacity,
                    alignSelf: fullWidth ? 'stretch' : 'flex-start',
                },
                focused && styles.ring,
                style,
            ];
        }, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.labelBox, children: [widest !== shown ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { accessible: false, importantForAccessibility: "no", style: [styles.label, primary && styles.labelPrimary, styles.sizer], children: widest })) : null, (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [
                        styles.label,
                        primary && styles.labelPrimary,
                        { color: buttonAppearance(variant, disabled ? 'disabled' : 'rest').labelColor },
                        widest !== shown && styles.overlaid,
                    ], children: shown })] }) }));
}
const styles = react_native_1.StyleSheet.create({
    base: {
        borderRadius: tokens_generated_1.radius.control,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    default: { minHeight: tokens_generated_1.height.control },
    compact: { minHeight: tokens_generated_1.height.controlSm, paddingHorizontal: 12 },
    outline: { borderWidth: 1 },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    labelBox: { alignItems: 'center', justifyContent: 'center' },
    label: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        lineHeight: 16,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    // R24.11: only a primary button's label is larger; the rest stay at the 11px label size.
    labelPrimary: {
        fontSize: mobile_1.primaryLabel.fontSize,
        letterSpacing: mobile_1.primaryLabel.fontSize * mobile_1.primaryLabel.letterSpacing,
        lineHeight: mobile_1.primaryLabel.lineHeight,
    },
    sizer: { opacity: 0 },
    overlaid: { position: 'absolute', left: 0, right: 0 },
});
