"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextInput = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection. Every default can be overridden by `style` and the colour props.
 */
exports.TextInput = (0, react_1.forwardRef)(function TextInput({ style, ...props }, ref) {
    return ((0, jsx_runtime_1.jsx)(react_native_1.TextInput, { ref: ref, placeholderTextColor: tokens_generated_1.ink.ink3, selectionColor: mobile_1.control.accent, ...props, style: [{ fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink1 }, style] }));
});
