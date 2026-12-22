"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Chip = Chip;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise filter chip (C6): a 32px pill that filters or toggles what a screen
// lists. A status or a plain tag is not a chip, and an exclusive switch of view
// is Segmented.
//
// A selected chip is tomato. That is an owner decision and an intended
// exception to R1, which otherwise keeps tomato for the one primary action.
//
// The visual height stays 32 and hitSlop grows the touch target to 44 (R24.5).
// hitSlop adds no layout space and never reaches past its parent, so give a
// horizontal ScrollView 6px of vertical padding, and rows that wrap a 12px gap.
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
const ROLE = { toggle: 'checkbox', choice: 'radio', menu: 'button', remove: 'button' };
/** R17.1: icons are 14–19px. The chevron and × are smaller marks beside the label. */
const ICON = 14;
const MARK = 10;
function colours(selected, pressed, disabled) {
    if (selected) {
        const fill = disabled ? mobile_1.control.disabledPrimary : pressed ? tokens_generated_1.derived.tomatoHover : tokens_generated_1.palette.tomato;
        return { backgroundColor: fill, borderColor: fill, content: tokens_generated_1.palette.milk, count: tokens_generated_1.palette.milk };
    }
    if (disabled) {
        return { backgroundColor: tokens_generated_1.surfaces.paper, borderColor: tokens_generated_1.surfaces.border, content: tokens_generated_1.ink.ink3, count: tokens_generated_1.ink.ink3 };
    }
    return {
        backgroundColor: pressed ? tokens_generated_1.surfaces.tint : tokens_generated_1.surfaces.paper,
        borderColor: tokens_generated_1.surfaces.borderStrong,
        content: tokens_generated_1.palette.stone,
        count: tokens_generated_1.ink.ink2,
    };
}
function Chip({ label, onPress, variant = 'toggle', selected = false, count, icon, disabled = false, accessibilityLabel, accessibilityHint, style, testID, }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = focusedNow || forced === 'focus';
    const on = variant === 'remove' || selected;
    // Pressing changes only the fill, so the content reads its colours at rest.
    const c = colours(on, false, disabled);
    const spoken = variant === 'remove'
        ? `Remove ${label} filter`
        : !count
            ? label
            : variant === 'menu'
                ? `${label}, ${count} selected`
                : `${label}, ${count}`;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: onPress, onFocus: () => setFocused(true), onBlur: () => setFocused(false), disabled: disabled, hitSlop: mobile_1.hitSlop.controlSm, accessibilityRole: ROLE[variant], accessibilityLabel: accessibilityLabel ?? spoken, accessibilityHint: accessibilityHint ?? (variant === 'menu' ? 'Opens the list' : undefined), accessibilityState: {
            disabled,
            ...(variant === 'toggle' || variant === 'choice' ? { checked: selected } : null),
            // A checkbox or radio already says it is checked; only the menu button needs "selected".
            ...(variant === 'menu' ? { selected } : null),
        }, testID: testID, style: ({ pressed }) => {
            const fill = colours(on, !disabled && (pressed || forced === 'pressed'), disabled);
            return [styles.chip, { backgroundColor: fill.backgroundColor, borderColor: fill.borderColor }, focused && styles.ring, style];
        }, children: [typeof icon === 'string' ? ((0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: icon, style: styles.icon, tintColor: c.content })) : (icon?.({ color: c.content, size: ICON })), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.label, { color: c.content }], children: label }), count ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, styles.count, { color: c.count }], children: count }) : null, variant === 'menu' ? (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "chevron.down", style: styles.mark, tintColor: c.content }) : null, variant === 'remove' ? (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "xmark", style: styles.mark, tintColor: c.content }) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        minHeight: tokens_generated_1.height.controlSm,
        // A short label such as ALL still gets a 44px-wide target.
        minWidth: mobile_1.touchTarget,
        maxWidth: '100%',
        paddingHorizontal: 12,
        borderWidth: 1,
        borderRadius: tokens_generated_1.radius.pill,
    },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    icon: { width: ICON, height: ICON },
    mark: { width: MARK, height: MARK },
    label: {
        flexShrink: 1,
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        // Web's chip tracks .06em, so a long name such as CERTIFICATIONS stays short.
        letterSpacing: tokens_generated_1.fontSize.label * 0.06,
        lineHeight: 16,
        textTransform: 'uppercase',
    },
    count: { flexShrink: 0, fontFamily: mobile_1.fonts.display.black, fontVariant: ['tabular-nums'] },
});
