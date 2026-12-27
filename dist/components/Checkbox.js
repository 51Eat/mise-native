"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Checkbox = Checkbox;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Checkbox, for choices and consent (an on/off setting is a Switch).
// Anatomy from web's mise/ui/Checkbox.vue and C13: pine with a milk check when
// ticked, a control-outline (3:1) box when not. Focus, error and disabled follow the
// C6 field and toggle. The label and error are part of the press target.
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
/** The drawn box. Web's is 16px in a table row; a phone draws it at 20. */
const BOX = 20;
/**
 * R3.6: a checkbox takes a fixed 4px corner, not a scale step. At control (12)
 * the box draws as a circle and reads as a radio. Web's Checkbox uses the same 4.
 */
const CHECKBOX_RADIUS = 4;
function Checkbox({ label, checked, onChange, error, disabled = false, style, testID }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = !disabled && (focusedNow || forced === 'focus');
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => onChange(!checked), disabled: disabled, onFocus: () => setFocused(true), onBlur: () => setFocused(false), accessibilityRole: "checkbox", 
        // In the name, not a hint: VoiceOver users can turn hints off.
        accessibilityLabel: error ? `${label}, ${error}` : label, accessibilityState: { checked, disabled }, testID: testID, style: [styles.target, style], children: ({ pressed }) => {
            const down = !disabled && (pressed || forced === 'pressed');
            return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.box,
                            down && styles.boxPressed,
                            checked && styles.boxChecked,
                            checked && down && styles.boxCheckedPressed,
                            disabled && styles.boxDisabled,
                            // As in TextField: error wins over focus, and its ring is tomato.
                            focused && styles.ring,
                            error ? styles.boxInvalid : null,
                        ], children: checked ? (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "checkmark", size: 14, style: styles.check, tintColor: disabled ? tokens_generated_1.ink.ink3 : tokens_generated_1.ink.inkInvert }) : null }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.text, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, disabled && styles.labelDisabled], children: label }), error ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityLiveRegion: "polite", style: styles.error, children: error })) : null] })] }));
        } }));
}
const styles = react_native_1.StyleSheet.create({
    target: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        minHeight: mobile_1.touchTarget,
        // Centres a one-line row in the 44px target and keeps the box on the first line of a longer one.
        paddingVertical: (mobile_1.touchTarget - BOX) / 2,
    },
    box: {
        width: BOX,
        height: BOX,
        borderRadius: CHECKBOX_RADIUS,
        borderWidth: 1,
        borderColor: tokens_generated_1.surfaces.borderControl,
        backgroundColor: tokens_generated_1.surfaces.paper,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Darker than rest, as web moves its hover borders to ink-2.
    boxPressed: { borderColor: tokens_generated_1.ink.ink2, backgroundColor: tokens_generated_1.surfaces.tint },
    boxChecked: { borderColor: mobile_1.control.accent, backgroundColor: mobile_1.control.accent },
    boxCheckedPressed: { opacity: 0.85 },
    boxDisabled: { borderColor: tokens_generated_1.surfaces.border, backgroundColor: tokens_generated_1.surfaces.tint },
    ring: {
        borderColor: mobile_1.control.accent,
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    boxInvalid: { borderColor: tokens_generated_1.palette.tomato, outlineColor: mobile_1.control.focusRingErrorColor },
    check: { width: 14, height: 14 },
    text: { flex: 1, gap: 4 },
    // A line as tall as the box, so the two line up.
    label: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, lineHeight: BOX, color: tokens_generated_1.ink.ink1 },
    labelDisabled: { color: tokens_generated_1.ink.ink3 },
    error: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, lineHeight: 18, color: tokens_generated_1.palette.tomato },
});
