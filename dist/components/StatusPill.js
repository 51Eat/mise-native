"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusPill = StatusPill;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise status pill (§5): a dot and a caps word. Status is never colour alone
// (R1.2), so the word always shows, and it is drawn in ink-1: cider and olive
// text on milk fail 4.5:1 at this size, so the dot carries the colour.
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Tone_1 = require("./Tone");
/** The dot is 8px: round, and half a body line of text 11px high. */
const DOT = 8;
function StatusPill({ label, tone, style }) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { accessible: true, accessibilityLabel: label, style: [styles.pill, style], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.dot, { backgroundColor: Tone_1.toneColor[tone] }] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.word, children: label })] }));
}
const styles = react_native_1.StyleSheet.create({
    pill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6 },
    dot: { width: DOT, height: DOT, borderRadius: tokens_generated_1.radius.pill },
    word: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink1,
    },
});
