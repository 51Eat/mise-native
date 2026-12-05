"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Switch = Switch;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
/**
 * React Native's Switch in Mise colours: the on-state is pine (R1, R8.3), the
 * off track is fleece-strong on iOS ("toggle track / inert fill") and a darker
 * ink-2 blend on Android, where the milk thumb would otherwise vanish on it. The platform draws
 * the pressed, focus and disabled states.
 */
function Switch(props) {
    return ((0, jsx_runtime_1.jsx)(react_native_1.Switch, { trackColor: { false: react_native_1.Platform.OS === 'android' ? mobile_1.control.switchOffTrackAndroid : tokens_generated_1.derived.fleeceStrong, true: mobile_1.control.accent }, thumbColor: react_native_1.Platform.OS === 'android' ? tokens_generated_1.palette.milk : undefined, ios_backgroundColor: tokens_generated_1.derived.fleeceStrong, ...props }));
}
