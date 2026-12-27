"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextInput = exports.inputStandard = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
/**
 * The one input standard (Mise §5 Field, R3.2, R3.3, R8.2, R8.3), for every text input in both apps.
 * TextInput's styles are built from these values; anything that is not a React Native TextInput
 * (Stripe's CardField) reads them here.
 */
exports.inputStandard = {
    /** R3.3: a control is 40 tall. A minimum, so larger system text still fits. */
    minHeight: tokens_generated_1.height.control,
    /** A multiline note's minimum height, about four lines. */
    multilineMinHeight: 96,
    /** A composer grows from one line to this, then scrolls. */
    composerMaxHeight: 120,
    paddingHorizontal: 12,
    borderWidth: 1,
    /** R3.2: control radius. */
    borderRadius: tokens_generated_1.radius.control,
    borderColor: tokens_generated_1.surfaces.borderControl,
    backgroundColor: tokens_generated_1.surfaces.paper,
    fontFamily: mobile_1.fonts.body.regular,
    fontSize: tokens_generated_1.fontSize.body,
    color: tokens_generated_1.ink.ink1,
    /** R8.2: ink-3 is for meta only, which a placeholder is. */
    placeholderColor: tokens_generated_1.ink.ink3,
    selectionColor: mobile_1.control.accent,
    /** R8.3: pine border and the 3px pine ring at 45%, outside the box. */
    focus: { borderColor: tokens_generated_1.palette.pine, ringWidth: mobile_1.control.focusRingWidth, ringColor: tokens_generated_1.focus.ring },
    /** Error wins over focus: the border stays tomato and the ring is tomato at the same 45%. */
    error: { borderColor: tokens_generated_1.palette.tomato, ringColor: mobile_1.control.focusRingErrorColor },
    disabled: { backgroundColor: tokens_generated_1.surfaces.tint, borderColor: tokens_generated_1.surfaces.border, color: tokens_generated_1.ink.ink2 },
};
const variantProps = {
    default: {},
    search: { returnKeyType: 'search', autoCorrect: false, accessibilityRole: 'search' },
    code: { autoCapitalize: 'characters', autoCorrect: false, spellCheck: false, autoComplete: 'off' },
    quantity: { keyboardType: 'decimal-pad', selectTextOnFocus: true },
    composer: { multiline: true },
};
const clearHitSlop = (0, mobile_1.hitSlopTo44)({ height: 16, width: 16 });
/**
 * Mise's text input: a bordered box (paper, 1px border-control, radius.control, at least 40 tall, 12px
 * sides) with React Native's TextInput inside it in the body face. Focus draws a pine border and the
 * 3px pine ring at 45%; an error draws a tomato border and, focused, a tomato ring; a field that
 * isn't `editable` is tinted. TextField adds a label and the help or error line.
 *
 * The ring is an `outline` on the box, which is a View. React Native 0.83 draws `outline*` on a View
 * on both platforms but not on an Android EditText, so the EditText itself gets no border, radius or
 * outline. Those keys on an EditText also made Android swap its background drawable at focus and
 * shift the text. The box has the same style keys in every state and only their values change.
 *
 * `style` goes on the box, the outermost view on both platforms, so `flex`, `flexBasis`, `width` and
 * margins place it in its parent the same way on iOS and Android. The input fills the box along the
 * box's row, and stretches to the box's height, never past it: a `flexBasis` in a row parent sets
 * the width and leaves the height alone (51EAT-464).
 */
exports.TextInput = (0, react_1.forwardRef)(function TextInput({ variant = 'default', invalid = false, prefix, searching = false, onClear, trailing, inputComponent, style, onFocus, onBlur, ...props }, ref) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    // The workbench forces focus for a screenshot; apps always get null.
    const forced = (0, forcedState_1.useForcedState)();
    const focused = focusedNow || forced === 'focus';
    const Input = inputComponent ?? react_native_1.TextInput;
    // A prop passed as undefined (a wrapper forwarding an unset prop) keeps the variant's default.
    const merged = { ...variantProps[variant] };
    for (const [key, value] of Object.entries(props))
        if (value !== undefined)
            merged[key] = value;
    const multiline = !!merged.multiline;
    const disabled = merged.editable === false;
    const search = variant === 'search';
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
            styles.box,
            multiline && styles.boxMultiline,
            variant === 'composer' && styles.boxComposer,
            variant === 'quantity' && styles.boxQuantity,
            disabled && styles.boxDisabled,
            invalid && styles.boxInvalid,
            focused && styles.boxFocused,
            focused && !invalid && styles.boxFocusedPine,
            style,
        ], children: [search ? (searching ? ((0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "small", color: exports.inputStandard.placeholderColor, style: [styles.adornment, styles.leading] })) : ((0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "magnifyingglass", style: [styles.adornment, styles.leading], tintColor: exports.inputStandard.placeholderColor }))) : null, prefix ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.prefix, children: prefix }) : null, (0, jsx_runtime_1.jsx)(Input, { ref: ref, ...merged, placeholderTextColor: exports.inputStandard.placeholderColor, selectionColor: exports.inputStandard.selectionColor, onFocus: (e) => {
                    setFocused(true);
                    onFocus?.(e);
                }, onBlur: (e) => {
                    setFocused(false);
                    onBlur?.(e);
                }, style: [
                    styles.input,
                    multiline && styles.inputMultiline,
                    variant === 'composer' && styles.inputComposer,
                    variant === 'quantity' && styles.inputQuantity,
                    disabled && styles.inputDisabled,
                ] }), search && onClear && merged.value ? ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onClear, hitSlop: clearHitSlop, accessibilityRole: "button", accessibilityLabel: "Clear search", style: styles.clear, children: (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "xmark.circle.fill", style: styles.adornment, tintColor: exports.inputStandard.placeholderColor }) })) : null, trailing ? (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.trailing, children: trailing }) : null] }));
});
const s = exports.inputStandard;
const styles = react_native_1.StyleSheet.create({
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: s.minHeight,
        paddingHorizontal: s.paddingHorizontal,
        backgroundColor: s.backgroundColor,
        borderWidth: s.borderWidth,
        borderColor: s.borderColor,
        borderRadius: s.borderRadius,
        // Every ring key is present in every state and only the width changes on focus, 0 to 3.
        outlineWidth: 0,
        outlineColor: s.focus.ringColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    boxMultiline: { minHeight: s.multilineMinHeight, alignItems: 'flex-start' },
    // A composer grows from one line, and a send button inside it stays at the bottom.
    boxComposer: { minHeight: s.minHeight, alignItems: 'flex-end' },
    boxQuantity: { width: 84 },
    boxDisabled: { backgroundColor: s.disabled.backgroundColor, borderColor: s.disabled.borderColor },
    boxInvalid: { borderColor: s.error.borderColor, outlineColor: s.error.ringColor },
    boxFocused: { outlineWidth: s.focus.ringWidth },
    boxFocusedPine: { borderColor: s.focus.borderColor },
    adornment: { width: 16, height: 16, flexShrink: 0, alignSelf: 'center' },
    leading: { marginRight: 8 },
    clear: { marginLeft: 8, alignSelf: 'center' },
    // One line tall, so a send button is centred on the last line of a composer.
    trailing: { marginLeft: 8, minHeight: s.minHeight - 2 * s.borderWidth, justifyContent: 'center' },
    prefix: { fontFamily: s.fontFamily, fontSize: s.fontSize, color: tokens_generated_1.ink.ink2, marginRight: 2, alignSelf: 'center' },
    input: {
        flex: 1,
        // Fills the box's height, so a tap anywhere in the 40px focuses it, but never more than the box.
        alignSelf: 'stretch',
        minWidth: 0,
        paddingVertical: 0,
        paddingHorizontal: 0,
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        color: s.color,
        textAlignVertical: 'center',
    },
    inputMultiline: { paddingVertical: 10, textAlignVertical: 'top' },
    inputComposer: { paddingVertical: 8, maxHeight: s.composerMaxHeight - 2 * s.borderWidth },
    inputQuantity: { textAlign: 'right' },
    inputDisabled: { color: s.disabled.color },
});
