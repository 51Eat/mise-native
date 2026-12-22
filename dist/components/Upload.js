"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Upload = Upload;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Upload (C13): a photo slot and its upload, "one cover, the rest a roll".
// The tile draws the slot and its states; the image picker, permissions and the
// request stay in the app, which passes what to show. A phone has no drag and
// drop, so the spec's drop zone is the empty tile, pressed to pick.
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_image_1 = require("expo-image");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
/** C13's tile sizes. */
const UPLOAD_SIZE = {
    cover: { width: 170, height: 112 },
    roll: { width: 112, height: 112 },
};
const PROGRESS_HEIGHT = 4;
function Upload({ variant = 'roll', status: statusProp, uri, progress, onPick, onRetry, onRemove, disabled = false, label, hint, accessibilityLabel, style, testID, }) {
    const [focusedOn, setFocused] = (0, react_1.useState)(null);
    const forced = (0, forcedState_1.useForcedState)();
    const status = statusProp ?? (uri ? 'uploaded' : 'empty');
    const cover = variant === 'cover';
    const name = accessibilityLabel ?? (cover ? 'Cover photo' : 'Photo');
    const words = label ?? (cover ? 'Add cover' : 'Add photo');
    const percent = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
    const removable = !!onRemove && (status === 'uploaded' || status === 'error');
    const picture = uri ? ((0, jsx_runtime_1.jsx)(expo_image_1.Image, { source: { uri }, style: [styles.fill, disabled && styles.faded], contentFit: "cover" })) : null;
    const coverMark = cover && uri ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.coverMark, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.coverText, children: "Cover" }) })) : null;
    const failed = (pressed) => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.clip, children: [picture, (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.fill, { backgroundColor: (0, mobile_1.withAlpha)(pressed ? tokens_generated_1.surfaces.tint : tokens_generated_1.surfaces.paper, 0.86) }] })] }), (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "exclamationmark.triangle", style: styles.icon, tintColor: disabled ? tokens_generated_1.ink.ink3 : tokens_generated_1.palette.tomato }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.words, disabled && styles.wordsDisabled], children: onRetry ? 'Retry' : 'Failed' }), coverMark] }));
    const pressable = (look) => ({
        disabled,
        onFocus: () => setFocused('tile'),
        onBlur: () => setFocused(null),
        accessibilityRole: 'button',
        accessibilityState: { disabled },
        style: ({ pressed }) => [
            styles.tile,
            look(!disabled && (pressed || forced === 'pressed')),
            !disabled && (focusedOn === 'tile' || forced === 'focus') && styles.ring,
        ],
    });
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [UPLOAD_SIZE[variant], style], testID: testID, children: [status === 'empty' ? ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { ...pressable((pressed) => [styles.empty, pressed && styles.emptyPressed, disabled && styles.emptyDisabled]), onPress: onPick, accessibilityLabel: accessibilityLabel ? `${words}, ${accessibilityLabel}` : words, accessibilityHint: hint, children: [(0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "photo.badge.plus", style: styles.icon, tintColor: tokens_generated_1.ink.ink3 }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.words, disabled && styles.wordsDisabled], children: words }), hint ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 2, style: styles.hint, children: hint })) : null] })) : status === 'error' ? (onRetry ? ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { ...pressable(() => [styles.error, disabled && styles.emptyDisabled]), onPress: onRetry, accessibilityLabel: `${name} didn't upload. Retry`, children: ({ pressed }) => failed(!disabled && (pressed || forced === 'pressed')) })) : ((0, jsx_runtime_1.jsx)(react_native_1.View, { accessible: true, accessibilityRole: "image", accessibilityLabel: `${name} didn't upload`, accessibilityState: { disabled }, style: [styles.tile, styles.error, disabled && styles.emptyDisabled], children: failed(false) }))) : ((0, jsx_runtime_1.jsxs)(react_native_1.View, { accessible: true, accessibilityRole: status === 'uploading' ? 'progressbar' : 'image', accessibilityLabel: status === 'uploading' ? `Uploading ${name}` : name, accessibilityState: { disabled, busy: status === 'uploading' }, accessibilityValue: status === 'uploading' && percent !== undefined ? { min: 0, max: 100, now: percent } : undefined, style: [styles.tile, styles.filled], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.clip, children: [picture, status === 'uploading' && percent !== undefined ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.track, children: (0, jsx_runtime_1.jsx)(react_native_1.View, { testID: "upload-progress", style: [styles.bar, { width: `${percent}%` }] }) })) : null] }), status === 'uploading' ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.working, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.words, styles.workingWords], children: "Uploading" }) })) : null, coverMark] })), removable ? ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onRemove, disabled: disabled, onFocus: () => setFocused('remove'), onBlur: () => setFocused(null), accessibilityRole: "button", accessibilityLabel: `Remove ${name}`, accessibilityState: { disabled }, style: styles.removeTarget, children: ({ pressed }) => ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                        styles.removeDot,
                        !disabled && (pressed || forced === 'pressed') && styles.removePressed,
                        disabled && styles.removeDisabled,
                        !disabled && (focusedOn === 'remove' || forced === 'focus') && styles.ring,
                    ], children: (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: "xmark", style: styles.removeIcon, tintColor: disabled ? tokens_generated_1.ink.ink3 : tokens_generated_1.palette.milk }) })) })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    tile: {
        width: '100%',
        height: '100%',
        borderRadius: tokens_generated_1.radius.surface,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingHorizontal: 4,
    },
    empty: { borderStyle: 'dashed', borderColor: tokens_generated_1.surfaces.borderStrong, backgroundColor: tokens_generated_1.surfaces.paper },
    emptyPressed: { borderColor: tokens_generated_1.ink.ink3, backgroundColor: tokens_generated_1.surfaces.tint },
    emptyDisabled: { borderColor: tokens_generated_1.surfaces.border, backgroundColor: tokens_generated_1.surfaces.tint },
    error: { borderColor: tokens_generated_1.palette.tomato },
    filled: { borderColor: tokens_generated_1.surfaces.border, backgroundColor: tokens_generated_1.surfaces.tint },
    // The picture is clipped here, not on the tile, so the tile's focus ring is never cut.
    // Its radius is off the scale on purpose: it is the inner curve of the tile's 1px border.
    clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: tokens_generated_1.radius.surface - 1, overflow: 'hidden' },
    fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    faded: { opacity: 0.5 },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    icon: { width: 20, height: 20 },
    words: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        lineHeight: 16,
        textTransform: 'uppercase',
        textAlign: 'center',
        color: tokens_generated_1.ink.ink1,
    },
    wordsDisabled: { color: tokens_generated_1.ink.ink3 },
    hint: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, lineHeight: 16, textAlign: 'center', color: tokens_generated_1.ink.ink3 },
    // UPLOADING is 91pt of Gunterz at the label's .12em, over the square tile's room. At .06em
    // (as Chip tracks) with 4pt sides it is 85pt in 94.
    workingWords: { letterSpacing: tokens_generated_1.fontSize.label * 0.06 },
    working: { paddingHorizontal: 4, paddingVertical: 4, borderRadius: tokens_generated_1.radius.pill, backgroundColor: tokens_generated_1.surfaces.paper },
    track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: PROGRESS_HEIGHT, backgroundColor: tokens_generated_1.surfaces.paper },
    bar: { height: PROGRESS_HEIGHT, backgroundColor: tokens_generated_1.palette.pine },
    coverMark: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: tokens_generated_1.radius.pill,
        backgroundColor: tokens_generated_1.palette.stone,
    },
    coverText: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        lineHeight: 16,
        textTransform: 'uppercase',
        color: tokens_generated_1.palette.milk,
    },
    // A 44px target inside the tile's corner: hitSlop can't reach past the parent on Android.
    removeTarget: { position: 'absolute', top: 0, right: 0, width: mobile_1.touchTarget, height: mobile_1.touchTarget, alignItems: 'center', justifyContent: 'center' },
    removeDot: {
        width: tokens_generated_1.height.controlSm,
        height: tokens_generated_1.height.controlSm,
        borderRadius: tokens_generated_1.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens_generated_1.palette.stone,
    },
    removePressed: { opacity: 0.85 },
    removeDisabled: { backgroundColor: tokens_generated_1.palette.fleece },
    removeIcon: { width: 12, height: 12 },
});
