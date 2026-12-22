"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextField = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Field (§5): label in caps above, a 40px control, help or error 14px
// below, focus is the pine ring. Errors name the fix, not the failure
// (R14.2/R20): write "Enter a price like 4.50", not "Invalid price".
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const TextInput_1 = require("./TextInput");
exports.TextField = (0, react_1.forwardRef)(function TextField({ label, error, help, prefix, inputComponent, multiline, editable = true, style, onFocus, onBlur, accessibilityLabel, ...props }, ref) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = focusedNow || forced === 'focus';
    const Input = inputComponent ?? TextInput_1.TextInput;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.label, children: label }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.box,
                    multiline && styles.boxMultiline,
                    !editable && styles.boxDisabled,
                    // Error wins over focus: the border stays tomato and the ring is tomato too.
                    error ? styles.boxInvalid : null,
                    focused && styles.boxFocused,
                    focused && !error && styles.boxFocusedPine,
                ], children: [prefix ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.prefix, children: prefix }) : null, (0, jsx_runtime_1.jsx)(Input, { ref: ref, ...(inputComponent ? null : { focusRing: false }), placeholderTextColor: tokens_generated_1.ink.ink3, selectionColor: mobile_1.control.accent, ...props, multiline: multiline, editable: editable, accessibilityLabel: accessibilityLabel ?? label, onFocus: (e) => {
                            setFocused(true);
                            onFocus?.(e);
                        }, onBlur: (e) => {
                            setFocused(false);
                            onBlur?.(e);
                        }, style: [styles.input, multiline && styles.inputMultiline, !editable && styles.inputDisabled, style] })] }), error ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityLiveRegion: "polite", style: [styles.note, styles.error], children: error })) : help ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.note, styles.help], children: help })) : null] }));
});
const styles = react_native_1.StyleSheet.create({
    container: { gap: 4 },
    label: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink1,
    },
    box: {
        minHeight: tokens_generated_1.height.control,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        backgroundColor: tokens_generated_1.surfaces.paper,
        borderWidth: 1,
        borderColor: tokens_generated_1.surfaces.borderStrong,
        borderRadius: tokens_generated_1.radius.control,
        // The ring's keys are always present and only the width changes on focus, as in TextInput.
        outlineWidth: 0,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    boxMultiline: { minHeight: 96, alignItems: 'flex-start' },
    boxDisabled: { backgroundColor: tokens_generated_1.surfaces.tint },
    boxInvalid: { borderColor: tokens_generated_1.palette.tomato, outlineColor: mobile_1.control.focusRingErrorColor },
    boxFocused: { outlineWidth: mobile_1.control.focusRingWidth },
    boxFocusedPine: { borderColor: tokens_generated_1.palette.pine },
    prefix: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink2, marginRight: 2 },
    // Font, size and colour are set here too, so an `inputComponent` that is not Mise's TextInput (a masked input) draws the same.
    input: { flex: 1, paddingVertical: 0, paddingHorizontal: 0, fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink1 },
    inputMultiline: { paddingTop: 10, paddingBottom: 10, textAlignVertical: 'top' },
    inputDisabled: { color: tokens_generated_1.ink.ink2 },
    note: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, lineHeight: 18 },
    error: { color: tokens_generated_1.palette.tomato },
    help: { color: tokens_generated_1.ink.ink2 },
});
