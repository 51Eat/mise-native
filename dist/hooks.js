"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useKeyboardVisible = useKeyboardVisible;
const react_1 = require("react");
const react_native_1 = require("react-native");
/**
 * True while the soft keyboard is up on Android. iOS never needs it: its tab
 * bar stays under the keyboard. Android resizes the window for the keyboard,
 * which lifts the Material tab bar to sit on top of it and eats a sixth of the
 * screen, so a screen hides its tab bar while this is true. Always false on iOS.
 */
function useKeyboardVisible() {
    const [visible, setVisible] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (react_native_1.Platform.OS !== 'android')
            return;
        const show = react_native_1.Keyboard.addListener('keyboardDidShow', () => setVisible(true));
        const hide = react_native_1.Keyboard.addListener('keyboardDidHide', () => setVisible(false));
        return () => {
            show.remove();
            hide.remove();
        };
    }, []);
    return visible;
}
