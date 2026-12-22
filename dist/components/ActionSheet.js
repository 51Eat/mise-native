"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.showActionSheet = showActionSheet;
exports.dismissActionSheet = dismissActionSheet;
exports.ActionSheetHost = ActionSheetHost;
const jsx_runtime_1 = require("react/jsx-runtime");
// One call that opens a list of actions: ActionSheetIOS on iOS, a bottom list
// on Android, where ActionSheetIOS does not exist and calling it crashes the
// screen. Mount <ActionSheetHost /> once at the root for Android. Without a
// host the call falls back to Alert.alert (three buttons at most there).
//
//   showActionSheet({
//     title: 'Bulletin',
//     actions: [
//       { label: 'Edit bulletin', onPress: goEdit },
//       { label: 'Delete bulletin', destructive: true, onPress: confirmDelete },
//     ],
//   });
//
// Cancel is always added, last. Leave an action out to hide it (no `if`/`else`
// over two near-identical option lists).
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const mobile_1 = require("../mobile");
const forcedState_1 = require("../lib/forcedState");
const store_1 = require("../lib/store");
const tokens_generated_1 = require("../tokens.generated");
const react_1 = require("react");
const sheetStore = (0, store_1.createStore)(null);
function showActionSheet(options) {
    const { title, message, actions, cancelLabel = 'Cancel' } = options;
    if (actions.length === 0)
        return;
    if (react_native_1.Platform.OS === 'ios') {
        react_native_1.ActionSheetIOS.showActionSheetWithOptions({
            title,
            message,
            options: [...actions.map((a) => a.label), cancelLabel],
            cancelButtonIndex: actions.length,
            destructiveButtonIndex: actions.flatMap((a, i) => (a.destructive ? [i] : [])),
            // Mise is light-only.
            userInterfaceStyle: 'light',
        }, (index) => actions[index]?.onPress());
        return;
    }
    if (sheetStore.hosts > 0) {
        sheetStore.set(options);
        return;
    }
    react_native_1.Alert.alert(title ?? '', message, [
        ...actions.map((a) => ({ text: a.label, style: a.destructive ? 'destructive' : 'default', onPress: a.onPress })),
        { text: cancelLabel, style: 'cancel' },
    ]);
}
function dismissActionSheet() {
    sheetStore.set(null);
}
function Row({ label, onPress, destructive, bold }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const focused = focusedNow || forced === 'focus';
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { accessibilityRole: "button", onPress: onPress, onFocus: () => setFocused(true), onBlur: () => setFocused(false), style: ({ pressed }) => [styles.row, (pressed || forced === 'pressed') && styles.rowPressed, focused && styles.rowFocus], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.rowLabel, bold && styles.rowLabelBold, destructive && styles.rowLabelDestructive], children: label }) }));
}
/** Draws the sheet on Android. Mounted once at the root; draws nothing on iOS. */
function ActionSheetHost() {
    const options = sheetStore.use();
    const { bottom } = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    if (react_native_1.Platform.OS === 'ios')
        return null;
    const visible = options !== null;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.Modal, { transparent: true, visible: visible, animationType: "fade", onRequestClose: dismissActionSheet, statusBarTranslucent: true, children: [(0, jsx_runtime_1.jsx)(react_native_1.Pressable, { accessibilityLabel: options?.cancelLabel ?? 'Cancel', style: styles.scrim, onPress: dismissActionSheet }), options ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.panel, { paddingBottom: bottom + 8 }], children: [options.title || options.message ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.head, children: [options.title ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.title, children: options.title }) : null, options.message ? (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.message, children: options.message }) : null] })) : null, options.actions.map((a) => ((0, jsx_runtime_1.jsx)(Row, { label: a.label, destructive: a.destructive, onPress: () => {
                            dismissActionSheet();
                            a.onPress();
                        } }, a.label))), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.divider }), (0, jsx_runtime_1.jsx)(Row, { label: options.cancelLabel ?? 'Cancel', bold: true, onPress: dismissActionSheet })] })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    // The Modal is a full-screen window; the scrim fills it and the panel sits on the bottom edge over it.
    scrim: { ...react_native_1.StyleSheet.absoluteFillObject, backgroundColor: mobile_1.scrim },
    panel: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: tokens_generated_1.surfaces.paper,
        borderTopLeftRadius: tokens_generated_1.radius.dialog,
        borderTopRightRadius: tokens_generated_1.radius.dialog,
        paddingTop: 8,
    },
    head: { paddingHorizontal: 16, paddingVertical: 8, gap: 2 },
    title: { fontFamily: mobile_1.fonts.display.bold, fontSize: tokens_generated_1.fontSize.label, letterSpacing: tokens_generated_1.fontSize.label * 0.12, textTransform: 'uppercase', color: tokens_generated_1.ink.ink2 },
    message: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, color: tokens_generated_1.ink.ink2 },
    row: { minHeight: tokens_generated_1.height.row, justifyContent: 'center', paddingHorizontal: 16 },
    rowPressed: { backgroundColor: tokens_generated_1.surfaces.tint },
    rowFocus: { outlineWidth: mobile_1.control.focusRingWidth, outlineColor: mobile_1.control.focusRingColor, outlineStyle: 'solid', outlineOffset: -mobile_1.control.focusRingWidth },
    rowLabel: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.body, color: tokens_generated_1.ink.ink1 },
    rowLabelBold: { fontFamily: mobile_1.fonts.body.semiBold },
    rowLabelDestructive: { color: tokens_generated_1.palette.tomato },
    divider: { height: 1, marginVertical: 4, backgroundColor: tokens_generated_1.surfaces.border },
});
