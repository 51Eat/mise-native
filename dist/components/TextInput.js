"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextInput = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const layoutStyle_1 = require("../lib/layoutStyle");
const tokens_generated_1 = require("../tokens.generated");
/**
 * React Native's TextInput with Mise's body face. Without a family, Android
 * draws typed text and placeholders in Roboto next to Crimson Pro labels.
 * Colours follow Mise: ink-1 text, ink-3 placeholder (meta only, R8.2), pine
 * selection and the pine focus ring (full-strength, 3px, inset; tomato when `invalid`). Every default can be overridden by `style`
 * and the colour props.
 *
 * The focus ring is drawn two ways, because React Native 0.83 draws `outline*`
 * on an Android EditText not at all (confirmed on device), but draws it on iOS:
 *  - iOS: `outline*` on the input, inset by its own width. Every ring key is
 *    present in every state and only `outlineWidth` changes on focus, 0 to 3.
 *  - Android: the input sits in a wrapper with an overlay View over it, drawn
 *    only while focused (`borderWidth: 3`, pointerEvents none). The overlay is
 *    drawn on top, so it stays inset and an `overflow: hidden` parent cannot
 *    clip it. The wrapper takes the keys of `style` that place a box in its
 *    parent (margins, flex, alignSelf, position and offsets, width, min and max
 *    width, zIndex); the input keeps the rest, height included. When the wrapper
 *    grows in its parent (`flex`, `flexGrow` or `flexBasis`) the input gets `flex: 1`,
 *    so it fills the wrapper: a multiline note with `flex: 1` still fills its column. The ref, props
 *    and `style` a caller passes are the same on both platforms. The EditText gets no
 *    `borderRadius` or `outline*` of its own on Android: those keys are what
 *    made React Native swap its background drawable at focus and shift the text.
 */
exports.TextInput = (0, react_1.forwardRef)(function TextInput({ style, focusRing = true, invalid = false, onFocus, onBlur, ...props }, ref) {
    const [focused, setFocused] = (0, react_1.useState)(false);
    const ringColor = invalid ? mobile_1.control.focusRingInsetErrorColor : mobile_1.control.focusRingInsetColor;
    const base = { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink1 };
    const input = (inputStyle) => ((0, jsx_runtime_1.jsx)(react_native_1.TextInput, { ref: ref, placeholderTextColor: tokens_generated_1.ink.ink3, selectionColor: mobile_1.control.accent, ...props, onFocus: (e) => {
            setFocused(true);
            onFocus?.(e);
        }, onBlur: (e) => {
            setFocused(false);
            onBlur?.(e);
        }, style: inputStyle }));
    if (focusRing && react_native_1.Platform.OS === 'android') {
        const { outer, inner } = (0, layoutStyle_1.splitLayoutStyle)(style);
        return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: outer, children: [input([base, inner, (0, layoutStyle_1.growsInParent)(outer) && { flex: 1 }]), focused ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { pointerEvents: "none", accessible: false, importantForAccessibility: "no", style: [
                        react_native_1.StyleSheet.absoluteFill,
                        { borderWidth: mobile_1.control.focusRingWidth, borderColor: ringColor, borderRadius: inner.borderRadius ?? tokens_generated_1.radius.control },
                    ] })) : null] }));
    }
    return input([
        base,
        focusRing && {
            borderRadius: tokens_generated_1.radius.control,
            outlineWidth: focused ? mobile_1.control.focusRingWidth : 0,
            outlineColor: ringColor,
            outlineStyle: 'solid',
            // Negative: the ring sits inside the input's own bounds, so no ancestor clips it.
            outlineOffset: -mobile_1.control.focusRingWidth,
        },
        style,
    ]);
});
