"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NOTICE_TINT = exports.NOTICE_EDGE = void 0;
exports.Notice = Notice;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Button_1 = require("./Button");
const Tone_1 = require("./Tone");
/** The edge is 3px and the tint 8%, both from Mise §5. */
exports.NOTICE_EDGE = 3;
exports.NOTICE_TINT = 0.08;
function Notice({ tone = 'error', title, message, children, action, style }) {
    const color = Tone_1.toneColor[tone];
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View
    // Only an error interrupts a screen reader; the rest wait to be read.
    , { 
        // Only an error interrupts a screen reader; the rest wait to be read.
        accessibilityRole: tone === 'error' ? 'alert' : 'summary', accessibilityLiveRegion: tone === 'error' ? 'assertive' : 'polite', style: [styles.box, { backgroundColor: (0, mobile_1.withAlpha)(color, exports.NOTICE_TINT) }, style], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { testID: "notice-edge", style: [styles.edge, { backgroundColor: color }] }), title ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.title, children: title }) : null, message ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.message, children: message }) : null, children, action ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.action, children: (0, jsx_runtime_1.jsx)(Button_1.Button, { label: action.label, onPress: action.onPress, variant: "text", size: "compact" }) })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    box: {
        gap: 4,
        paddingVertical: 12,
        paddingLeft: 16 + exports.NOTICE_EDGE,
        paddingRight: 16,
        borderTopRightRadius: tokens_generated_1.radius.surface,
        borderBottomRightRadius: tokens_generated_1.radius.surface,
    },
    edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: exports.NOTICE_EDGE },
    title: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink1,
    },
    message: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, lineHeight: 22, color: tokens_generated_1.ink.ink1 },
    action: { alignItems: 'flex-start', marginLeft: -12 },
});
