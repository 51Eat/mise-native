"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AVATAR_TINT = void 0;
exports.initialsOf = initialsOf;
exports.Avatar = Avatar;
const jsx_runtime_1 = require("react/jsx-runtime");
// A person's or business's picture. Without a picture it draws the initials on
// a tint of a palette colour (Mise: "initials-on-category-tint"), or, with no
// name either, a symbol.
const react_native_1 = require("react-native");
const expo_image_1 = require("expo-image");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
/** The first letter of the first two words, capitalised: "Troy Farm Stand" → "TF". */
function initialsOf(name) {
    const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
    return words
        .slice(0, 2)
        .map((w) => Array.from(w)[0].toUpperCase())
        .join('');
}
/** Initials are 38% of the box, the icon 44%, as the apps' avatars drew them. */
const INITIALS_RATIO = 0.38;
const ICON_RATIO = 0.44;
exports.AVATAR_TINT = 0.2;
function Avatar({ uri, name, tint = 'fleece', size = 46, shape = 'circle', fallbackIcon = 'storefront.fill', style }) {
    const corner = shape === 'circle' ? size / 2 : tokens_generated_1.radius.surface;
    const initials = initialsOf(name);
    const hasTint = !uri && !!initials;
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { accessible: !!name, accessibilityLabel: name ?? undefined, accessibilityRole: name ? 'image' : undefined, style: [
            styles.box,
            { width: size, height: size, borderRadius: corner },
            hasTint && { backgroundColor: (0, mobile_1.withAlpha)(tokens_generated_1.palette[tint], exports.AVATAR_TINT) },
            style,
        ], children: uri ? ((0, jsx_runtime_1.jsx)(expo_image_1.Image, { source: { uri }, style: { width: size, height: size, borderRadius: corner }, contentFit: "cover" })) : initials ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.initials, { fontSize: Math.round(size * INITIALS_RATIO) }], children: initials })) : ((0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: fallbackIcon, style: { width: Math.round(size * ICON_RATIO), height: Math.round(size * ICON_RATIO) }, tintColor: tokens_generated_1.palette.fleece })) }));
}
const styles = react_native_1.StyleSheet.create({
    box: { backgroundColor: tokens_generated_1.surfaces.page, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    initials: { fontFamily: mobile_1.fonts.display.bold, color: tokens_generated_1.ink.ink1 },
});
