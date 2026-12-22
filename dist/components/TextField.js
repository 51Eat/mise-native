"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextField = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Field (§5): label in caps above, the 40px control, help or error 14px
// below, focus is the pine ring. Errors name the fix, not the failure
// (R14.2/R20): write "Enter a price like 4.50", not "Invalid price".
const react_1 = require("react");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const TextInput_1 = require("./TextInput");
/** A labelled TextInput: the box, its states and its variants are TextInput's. */
exports.TextField = (0, react_1.forwardRef)(function TextField({ label, error, help, accessibilityLabel, ...props }, ref) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.label, children: label }), (0, jsx_runtime_1.jsx)(TextInput_1.TextInput, { ref: ref, ...props, invalid: !!error, accessibilityLabel: accessibilityLabel ?? label }), error ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityLiveRegion: "polite", style: [styles.note, styles.error], children: error })) : help ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.note, styles.help], children: help })) : null] }));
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
    note: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, lineHeight: 18 },
    error: { color: tokens_generated_1.palette.tomato },
    help: { color: tokens_generated_1.ink.ink2 },
});
