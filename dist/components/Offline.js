"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Offline = Offline;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise C12 "offline": the device has no connection. Notice's shape (3px edge,
// tint, radius 0 8 8 0) in quiet ink instead of tomato, because nothing the
// person did has failed.
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Button_1 = require("./Button");
const Icon_1 = require("./Icon");
const Notice_1 = require("./Notice");
function Offline({ message, onRetry, retrying, style }) {
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { accessibilityRole: "summary", accessibilityLiveRegion: "polite", style: [styles.box, style], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { testID: "offline-edge", style: styles.edge }), (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "wifi.slash", fallback: "wifi_off", style: styles.icon, tintColor: tokens_generated_1.ink.ink3 }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.message, children: message }), onRetry ? ((0, jsx_runtime_1.jsx)(Button_1.Button, { label: "Retry", workingLabel: "Retrying", working: retrying, onPress: onRetry, variant: "text", size: "compact", style: styles.retry })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    box: {
        flexDirection: 'row',
        gap: 12,
        paddingVertical: 12,
        paddingLeft: 16 + Notice_1.NOTICE_EDGE,
        paddingRight: 16,
        borderTopRightRadius: tokens_generated_1.radius.surface,
        borderBottomRightRadius: tokens_generated_1.radius.surface,
        backgroundColor: (0, mobile_1.withAlpha)(tokens_generated_1.palette.stone, 0.06),
    },
    edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: Notice_1.NOTICE_EDGE, backgroundColor: tokens_generated_1.ink.ink3 },
    // Centred on the message's first 22px line.
    icon: { width: 16, height: 16, marginTop: 3 },
    message: { flex: 1, fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, lineHeight: 22, color: tokens_generated_1.ink.ink2 },
    // The text button's own padding would set its label further in than the message.
    retry: { alignSelf: 'center', marginRight: -8 },
});
