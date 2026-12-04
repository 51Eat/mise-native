import type { ViewStyle } from 'react-native';
import { webFontFamily } from './tokens.generated';
/** R8.4: hit targets are 44px on touch. R12.1: "below 960 … all targets 44px". */
export declare const touchTarget = 44;
/**
 * hitSlop that grows a control of the given visual size to the 44px touch
 * target, split evenly across both sides. A side already at 44 or more gets none.
 */
export declare function hitSlopTo44(size: {
    height: number;
    width?: number;
}): {
    top: number;
    bottom: number;
    left: number;
    right: number;
};
/** Vertical hitSlop for the Mise control heights; width is the caller's to add. */
export declare const hitSlop: {
    /** 40px control → 44 */
    readonly control: {
        top: number;
        bottom: number;
        left: number;
        right: number;
    };
    /** 32px compact control → 44 */
    readonly controlSm: {
        top: number;
        bottom: number;
        left: number;
        right: number;
    };
    /** 36px dense row → 44 */
    readonly rowDense: {
        top: number;
        bottom: number;
        left: number;
        right: number;
    };
};
/**
 * Control colour is pine (decision 4 of 51EAT-430, Mise R1 and R8.3): the Switch
 * on-state, checkboxes, the focus ring and Android's accent. Tomato stays the
 * one primary action and errors. This replaces Phase 1's tomato accent.
 */
export declare const control: {
    readonly accent: "#4a6843";
    /** R8.3: the ring is 3px. The width is in the rules, not in tokens.css. */
    readonly focusRingWidth: 3;
    readonly focusRingColor: "rgba(74, 104, 67, 0.45)";
};
/**
 * Android elevation for the one Mise shadow, the overlay layer (R3.4).
 * Mise has no elevation scale. 12 is a judgement call at the closest platform
 * shadow to `0 12px 32px`. It has not been checked on a device yet: the step 2a
 * emulator screenshots confirm it or change it.
 */
export declare const elevation: {
    readonly overlay: 12;
};
type ShadowToken = {
    offsetX: number;
    offsetY: number;
    blur: number;
    spread: number;
    color: string;
};
/**
 * A CSS box shadow as a React Native style. CSS blur is twice the Gaussian
 * sigma and iOS's shadowRadius is the sigma, so shadowRadius = blur / 2.
 * React Native has no spread, so a token with one is refused. Android draws
 * from `elevation` and ignores the offset and radius; pass the elevation that
 * matches (see `elevation`).
 */
export declare function shadowStyle(token: ShadowToken, androidElevation: number): ViewStyle;
/** Ready-made style for the overlay layer: sheets, menus, toasts. */
export declare const overlayShadow: ViewStyle;
/**
 * The names the apps register with expo-font. React Native picks a custom font
 * by the registered name of one face, not by family plus weight, so each face
 * is its own entry. Both apps already register exactly these names; the fonts
 * themselves stay in the apps (Gunterz is licensed, Crimson Pro comes from
 * @expo-google-fonts/crimson-pro).
 */
export declare const fonts: {
    readonly display: {
        readonly regular: "Gunterz-Regular";
        readonly regularItalic: "Gunterz-Italic";
        readonly medium: "Gunterz-Medium";
        readonly mediumItalic: "Gunterz-MediumItalic";
        readonly bold: "Gunterz-Bold";
        readonly boldItalic: "Gunterz-BoldItalic";
        readonly black: "Gunterz-Black";
        readonly blackItalic: "Gunterz-BlackItalic";
    };
    readonly body: {
        readonly regular: "CrimsonPro_400Regular";
        readonly regularItalic: "CrimsonPro_400Regular_Italic";
        readonly semiBold: "CrimsonPro_600SemiBold";
        readonly bold: "CrimsonPro_700Bold";
    };
};
/** Whether a registered face belongs to the web family named in tokens.css. Used by the tests to catch the web renaming a family. */
export declare function isFaceOfWebFamily(face: string, role: keyof typeof webFontFamily): boolean;
/** Motion: Mise durations (R6.1) apply to custom animation only; native sheet, stack and tab transitions stay the platform's. */
export declare const motionDuration: {
    readonly hover: 100;
    readonly card: 140;
    readonly overlay: 200;
    readonly dialog: 280;
};
export {};
