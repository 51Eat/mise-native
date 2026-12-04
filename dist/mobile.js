"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.motionDuration = exports.fonts = exports.overlayShadow = exports.elevation = exports.control = exports.hitSlop = exports.touchTarget = void 0;
exports.hitSlopTo44 = hitSlopTo44;
exports.shadowStyle = shadowStyle;
exports.isFaceOfWebFamily = isFaceOfWebFamily;
const tokens_generated_1 = require("./tokens.generated");
/** R8.4: hit targets are 44px on touch. R12.1: "below 960 … all targets 44px". */
exports.touchTarget = 44;
/**
 * hitSlop that grows a control of the given visual size to the 44px touch
 * target, split evenly across both sides. A side already at 44 or more gets none.
 */
function hitSlopTo44(size) {
    const grow = (side) => (side === undefined ? 0 : Math.max(0, (exports.touchTarget - side) / 2));
    const vertical = grow(size.height);
    const horizontal = grow(size.width);
    return { top: vertical, bottom: vertical, left: horizontal, right: horizontal };
}
/** Vertical hitSlop for the Mise control heights; width is the caller's to add. */
exports.hitSlop = {
    /** 40px control → 44 */
    control: hitSlopTo44({ height: tokens_generated_1.height.control }),
    /** 32px compact control → 44 */
    controlSm: hitSlopTo44({ height: tokens_generated_1.height.controlSm }),
    /** 36px dense row → 44 */
    rowDense: hitSlopTo44({ height: tokens_generated_1.height.rowDense }),
};
/**
 * Control colour is pine (decision 4 of 51EAT-430, Mise R1 and R8.3): the Switch
 * on-state, checkboxes, the focus ring and Android's accent. Tomato stays the
 * one primary action and errors. This replaces Phase 1's tomato accent.
 */
exports.control = {
    accent: tokens_generated_1.palette.pine,
    /** R8.3: the ring is 3px. The width is in the rules, not in tokens.css. */
    focusRingWidth: 3,
    focusRingColor: tokens_generated_1.focus.ring,
};
/**
 * Android elevation for the one Mise shadow, the overlay layer (R3.4).
 * Mise has no elevation scale. 12 is a judgement call at the closest platform
 * shadow to `0 12px 32px`. It has not been checked on a device yet: the step 2a
 * emulator screenshots confirm it or change it.
 */
exports.elevation = {
    overlay: 12,
};
/**
 * A CSS box shadow as a React Native style. CSS blur is twice the Gaussian
 * sigma and iOS's shadowRadius is the sigma, so shadowRadius = blur / 2.
 * React Native has no spread, so a token with one is refused. Android draws
 * from `elevation` and ignores the offset and radius; pass the elevation that
 * matches (see `elevation`).
 */
function shadowStyle(token, androidElevation) {
    if (token.spread !== 0)
        throw new Error('shadowStyle: React Native has no shadow spread');
    return {
        shadowColor: token.color,
        shadowOffset: { width: token.offsetX, height: token.offsetY },
        shadowOpacity: 1,
        shadowRadius: token.blur / 2,
        elevation: androidElevation,
    };
}
/** Ready-made style for the overlay layer: sheets, menus, toasts. */
exports.overlayShadow = shadowStyle(tokens_generated_1.shadow.overlay, exports.elevation.overlay);
/**
 * The names the apps register with expo-font. React Native picks a custom font
 * by the registered name of one face, not by family plus weight, so each face
 * is its own entry. Both apps already register exactly these names; the fonts
 * themselves stay in the apps (Gunterz is licensed, Crimson Pro comes from
 * @expo-google-fonts/crimson-pro).
 */
exports.fonts = {
    display: {
        regular: 'Gunterz-Regular',
        regularItalic: 'Gunterz-Italic',
        medium: 'Gunterz-Medium',
        mediumItalic: 'Gunterz-MediumItalic',
        bold: 'Gunterz-Bold',
        boldItalic: 'Gunterz-BoldItalic',
        black: 'Gunterz-Black',
        blackItalic: 'Gunterz-BlackItalic',
    },
    body: {
        regular: 'CrimsonPro_400Regular',
        regularItalic: 'CrimsonPro_400Regular_Italic',
        semiBold: 'CrimsonPro_600SemiBold',
        bold: 'CrimsonPro_700Bold',
    },
};
/** Whether a registered face belongs to the web family named in tokens.css. Used by the tests to catch the web renaming a family. */
function isFaceOfWebFamily(face, role) {
    return face.replace(/[ _-]/g, '').startsWith(tokens_generated_1.webFontFamily[role].replace(/[ _-]/g, ''));
}
/** Motion: Mise durations (R6.1) apply to custom animation only; native sheet, stack and tab transitions stay the platform's. */
exports.motionDuration = tokens_generated_1.duration;
