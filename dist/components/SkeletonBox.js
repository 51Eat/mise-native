"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SKELETON_OPACITY = void 0;
exports.SkeletonBox = SkeletonBox;
const jsx_runtime_1 = require("react/jsx-runtime");
// A placeholder bar for loading content (R19.4: a skeleton in place, never a
// dimmed row or a spinner over 1s). It pulses between two opacities, once per
// `duration.dialog`, and holds still when the system asks for reduced motion
// (R6.5).
const react_1 = require("react");
const react_native_1 = require("react-native");
const tokens_generated_1 = require("../tokens.generated");
exports.SKELETON_OPACITY = { low: 0.4, high: 0.9 };
function SkeletonBox({ width, height, borderRadius = tokens_generated_1.radius.surface, style }) {
    const opacity = (0, react_1.useRef)(new react_native_1.Animated.Value(exports.SKELETON_OPACITY.low)).current;
    const [reduceMotion, setReduceMotion] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        let alive = true;
        Promise.resolve(react_native_1.AccessibilityInfo.isReduceMotionEnabled?.()).then((v) => alive && setReduceMotion(!!v));
        return () => {
            alive = false;
        };
    }, []);
    (0, react_1.useEffect)(() => {
        if (reduceMotion)
            return;
        const animation = react_native_1.Animated.loop(react_native_1.Animated.sequence([
            react_native_1.Animated.timing(opacity, { toValue: exports.SKELETON_OPACITY.high, duration: tokens_generated_1.duration.dialog, useNativeDriver: true }),
            react_native_1.Animated.timing(opacity, { toValue: exports.SKELETON_OPACITY.low, duration: tokens_generated_1.duration.dialog, useNativeDriver: true }),
        ]));
        animation.start();
        return () => animation.stop();
    }, [opacity, reduceMotion]);
    return ((0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { accessibilityElementsHidden: true, importantForAccessibility: "no", style: [{ width, height, borderRadius, backgroundColor: tokens_generated_1.palette.fleece, opacity }, style] }));
}
