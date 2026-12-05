"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionHeader = SectionHeader;
const jsx_runtime_1 = require("react/jsx-runtime");
// A section title with an optional action at the right. The title is the Mise
// section/card title (15px, R2.2); the action is the shared Button's compact
// text variant, so it gets pressed, focus and the 44px target from there.
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Button_1 = require("./Button");
function SectionHeader({ title, action, style }) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.row, style], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { accessibilityRole: "header", style: styles.title, children: title }), action ? (0, jsx_runtime_1.jsx)(Button_1.Button, { label: action.label, onPress: action.onPress, variant: "text", size: "compact" }) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    title: { flexShrink: 1, fontFamily: mobile_1.fonts.display.bold, fontSize: tokens_generated_1.fontSize.cardTitle, color: tokens_generated_1.ink.ink1 },
});
