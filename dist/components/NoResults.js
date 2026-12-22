"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NoResults = NoResults;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise C12 "no results": things exist, and this search or filter found none of
// them, so it always offers a way out (R15.5). C6 EmptyState is the other case,
// nothing existing yet: that one is centred with art; this one is a dashed card
// with none (§0b gives art to "nothing yet" only, and web draws none here).
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Button_1 = require("./Button");
function NoResults({ title, message, action, secondaryAction, style }) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.card, style], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityRole: "header", style: styles.title, children: title }), message ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.message, children: message }) : null, (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.actions, children: [(0, jsx_runtime_1.jsx)(Button_1.Button, { ...action, variant: action.variant ?? 'primary', size: "compact" }), secondaryAction ? (0, jsx_runtime_1.jsx)(Button_1.Button, { ...secondaryAction, variant: "outline", size: "compact" }) : null] })] }));
}
const styles = react_native_1.StyleSheet.create({
    card: {
        gap: 8,
        paddingVertical: 20,
        paddingHorizontal: 24,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: tokens_generated_1.surfaces.borderStrong,
        borderRadius: tokens_generated_1.radius.card,
        backgroundColor: tokens_generated_1.surfaces.paper,
    },
    title: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.cardTitle,
        letterSpacing: tokens_generated_1.fontSize.cardTitle * 0.02,
        lineHeight: 20,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink1,
    },
    message: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, lineHeight: 22, color: tokens_generated_1.ink.ink2 },
    // R24.5: 32px buttons that wrap need 12 between the rows so their 44px targets don't overlap.
    actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 12, marginTop: 4 },
});
