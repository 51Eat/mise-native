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
/** A colour with an alpha, for tints of the palette (Notice's 8% tint, a category tint, the scrim, an error ring). Takes `#rrggbb`. */
export declare function withAlpha(hex: string, alpha: number): string;
/** `fg` laid over `bg` at `alpha`, as a solid #rrggbb. For a fill that must not show what is behind it. */
export declare function blend(fg: string, bg: string, alpha: number): string;
/**
 * R24.11 (web#630): a primary (tomato) button draws a 15px caps label, still
 * 40px tall. Every other button label stays at the 11px label size. 15px is the
 * card-title size in tokens.css; its tracking is looser than R2.2's .12em
 * eyebrow so a long label such as "ADD TO BAG · $12.40" still fits beside a stepper.
 */
export declare const primaryLabel: {
    readonly fontSize: 15;
    readonly letterSpacing: 0.06;
    readonly lineHeight: 20;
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
    /**
     * The halo of a ring drawn OUTSIDE a box: TextField's box (beside a solid pine border) and a
     * focused Button. 45% pine, from tokens.css (R8.3).
     */
    readonly focusRingColor: "rgba(74, 104, 67, 0.45)";
    /**
     * The ring of a bare TextInput, drawn INSIDE the input over its own border (iOS outline,
     * Android overlay), at full strength: pine, or tomato when the field has an error. At 45% an inset
     * band only tinted the tan border olive and read as neither pine nor tomato; TextField's solid
     * border plus halo already read clearly, so those stay as they are.
     */
    readonly focusRingInsetColor: "#4a6843";
    readonly focusRingInsetErrorColor: "#b84328";
    /**
     * The halo of TextField's box when it has an error: tomato at the same 45% as the pine halo.
     * Error wins over focus, so the red border is not covered and the field still reads as invalid.
     */
    readonly focusRingErrorColor: string;
    /**
     * Android's off track for a Switch: ink-2 laid over paper as a solid. Fleece-strong
     * left a milk thumb at 2.0:1; ink-3 at 2.3:1. This is 4.1:1 against the thumb and 4.4:1
     * against a paper card, over the 3:1 non-text minimum. iOS keeps fleece-strong.
     */
    readonly switchOffTrackAndroid: string;
    /**
     * A disabled primary button: tomato at 50% over milk, as a solid, with a milk
     * label. It keeps the action's colour and is plainly unavailable. Label contrast is
     * 2.1:1, which WCAG exempts for disabled controls; the button is also announced as disabled.
     */
    readonly disabledPrimary: string;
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
 * is its own entry. Both apps already register the display and body names; the
 * fonts themselves stay in the apps (Gunterz is licensed, Crimson Pro comes from
 * @expo-google-fonts/crimson-pro). The accent face is Instrument Serif italic,
 * from @expo-google-fonts/instrument-serif, for one or two accent words inside a
 * Gunterz headline only (R2.1). Only the consumer app registers it so far.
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
    readonly accent: {
        readonly regularItalic: "InstrumentSerif_400Regular_Italic";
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
/** The scrim behind a modal sheet: stone, so it stays in the palette (R1.4 allows a dark scrim only over hero photography, and a modal is the other place a screen has to dim). */
export declare const scrim: string;
/**
 * The native tab bar's height, for placing something above it from the root
 * (a toast). iOS's is the system 49; Android's is Material 3's 80. Neither is a
 * Mise value: Mise has no tab bar on phones (R12.1 amendment, question 4).
 */
export declare const tabBarHeight: {
    readonly ios: 49;
    readonly android: 80;
};
/** How long a toast stays: R14.1's UNDO toast is 8s; a plain confirmation keeps the consumer app's 2.6s. */
export declare const toastDuration: {
    readonly plain: 2600;
    readonly withAction: 8000;
};
/** Spacing between a toast and whatever it floats above. Mise spacing is multiples of 4 (R3.1). */
export declare const toastGap = 16;
/** The gap between a toast's bottom edge and the top edge of the view it is anchored above (`showToast`'s `anchor`). Multiple of 4 (R3.1). */
export declare const toastAnchorGap = 8;
/** How long a toast waits for its anchor to be measured before it shows at the default position, in ms. */
export declare const toastAnchorTimeout = 250;
export {};
