"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmptyState = EmptyState;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Button_1 = require("./Button");
const Icon_1 = require("./Icon");
function EmptyState({ icon, art, title, subtitle, action }) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [art ?? (icon ? (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: icon, style: styles.icon, tintColor: tokens_generated_1.palette.fleece }) : null), (0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityRole: "header", style: styles.title, children: title }), subtitle ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.subtitle, children: subtitle }) : null, action ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.action, children: (0, jsx_runtime_1.jsx)(Button_1.Button, { label: action.label, onPress: action.onPress, variant: action.variant ?? 'primary' }) })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
    icon: { width: tokens_generated_1.height.row, height: tokens_generated_1.height.row },
    title: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.cardTitle,
        letterSpacing: tokens_generated_1.fontSize.cardTitle * 0.06,
        textTransform: 'uppercase',
        textAlign: 'center',
        color: tokens_generated_1.ink.ink1,
    },
    // Full width, not the measured width: on Android, centring a Crimson Pro line
    // by its own measured width can come up short and drop the last word.
    subtitle: { alignSelf: 'stretch', fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, lineHeight: 24, textAlign: 'center', color: tokens_generated_1.ink.ink2 },
    action: { marginTop: 4 },
});
