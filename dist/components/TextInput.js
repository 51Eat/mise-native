"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextInput = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
/** Drawn when the ring is off: same keys as the focused ring, so focusing never changes the style's shape. */
const RING_OFF = 'rgba(0, 0, 0, 0)';
/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection and the pine focus ring. Every default can be overridden by `style`
 * and the colour props.
 *
 * The ring's style keys are set in every state and only `outlineColor` changes
 * on focus. Adding `borderRadius` and `outline*` at the moment of focus makes
 * React Native on Android swap the EditText's background drawable for a
 * composite one, and the swap re-applies the drawable's default padding over the
 * layout padding: the text jumps sideways. Setting them from the first render does
 * the swap before layout, once.
 */
exports.TextInput = (0, react_1.forwardRef)(function TextInput({ style, focusRing = true, invalid = false, onFocus, onBlur, ...props }, ref) {
    const [focused, setFocused] = (0, react_1.useState)(false);
    return ((0, jsx_runtime_1.jsx)(react_native_1.TextInput, { ref: ref, placeholderTextColor: tokens_generated_1.ink.ink3, selectionColor: mobile_1.control.accent, ...props, onFocus: (e) => {
            setFocused(true);
            onFocus?.(e);
        }, onBlur: (e) => {
            setFocused(false);
            onBlur?.(e);
        }, style: [
            { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink1 },
            focusRing && {
                borderRadius: tokens_generated_1.radius.control,
                outlineWidth: mobile_1.control.focusRingWidth,
                outlineColor: focused ? (invalid ? mobile_1.control.focusRingErrorColor : mobile_1.control.focusRingColor) : RING_OFF,
                outlineStyle: 'solid',
                // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
                outlineOffset: -mobile_1.control.focusRingWidth,
            },
            style,
        ] }));
});
