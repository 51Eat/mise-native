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
 * selection and the pine focus ring. Every default can be overridden by `style`
 * and the colour props.
 *
 * The ring's style keys are set in every state and only `outlineWidth` changes
 * on focus (0 at rest, 3 focused). The colour is chosen by `invalid` and does not
 * change on focus. Two Android facts drive this (React Native 0.83, read from its
 * source, not yet confirmed on a device):
 *  - Adding `borderRadius` and `outline*` only at the moment of focus makes React
 *    Native swap the EditText's background for a composite drawable, which
 *    re-applies the drawable's default padding over the layout padding: the text
 *    jumps sideways. Set from the first render, the swap happens once, before layout.
 *  - Changing only `outlineColor` (transparent to pine) did not draw the ring on
 *    Android. A width change from 0 is the transition that is known to draw.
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
                outlineWidth: focused ? mobile_1.control.focusRingWidth : 0,
                outlineColor: invalid ? mobile_1.control.focusRingErrorColor : mobile_1.control.focusRingColor,
                outlineStyle: 'solid',
                // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
                outlineOffset: -mobile_1.control.focusRingWidth,
            },
            style,
        ] }));
});
