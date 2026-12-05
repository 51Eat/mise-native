"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SheetModal = SheetModal;
exports.sheetOptions = sheetOptions;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const tokens_generated_1 = require("../tokens.generated");
/**
 * A page sheet. iOS draws it as a card with its own top edge. Android has no
 * such presentation: the Modal fills the screen and, with the app edge to
 * edge, its first row sits under the status bar, so Cancel overlaps the clock
 * and taps on it are lost. There the sheet is padded by the system bars.
 */
function SheetModal({ children, backgroundColor = tokens_generated_1.surfaces.page, ...props }) {
    const insets = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { animationType: "slide", presentationStyle: "pageSheet", ...props, children: react_native_1.Platform.OS === 'android' ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: {
                flex: 1,
                backgroundColor,
                paddingTop: Math.max(insets.top, react_native_1.StatusBar.currentHeight ?? 0),
                paddingBottom: insets.bottom,
            }, children: children })) : (children) }));
}
/**
 * Screen options for a routed sheet.
 *
 * iOS presents a `formSheet` with its native header and grabber. On Android a
 * `formSheet` is a bottom sheet that never draws the stack header: no title,
 * no Cancel/Done, and the only way out is the system back gesture. There it
 * presents as a `modal`, which keeps the header (and its `title`, `headerLeft`
 * and `headerRight`) and gives bottom-anchored content such as a comment
 * composer a screen of its own to sit at the bottom of.
 *
 * `detents` are the fractions of the screen height the sheet may rest at on iOS.
 */
function sheetOptions(detents) {
    // Centred so a Cancel on the left and a title never run into each other.
    if (react_native_1.Platform.OS === 'android')
        return { presentation: 'modal', headerTitleAlign: 'center' };
    return {
        presentation: 'formSheet',
        sheetGrabberVisible: true,
        sheetAllowedDetents: detents,
    };
}
