// Hand-written. The sync (scripts/sync-tokens) never touches this file.
//
// Everything here is a value a phone needs that tokens.css can't give, or a
// translation of a token into React Native terms. Each one says which Mise
// rule it follows or departs from.
import type { ViewStyle } from 'react-native';
import { duration, focus, height, palette, shadow, surfaces, webFontFamily } from './tokens.generated';

/** R8.4: hit targets are 44px on touch. R12.1: "below 960 … all targets 44px". */
export const touchTarget = 44;

/**
 * hitSlop that grows a control of the given visual size to the 44px touch
 * target, split evenly across both sides. A side already at 44 or more gets none.
 */
export function hitSlopTo44(size: { height: number; width?: number }): {
  top: number;
  bottom: number;
  left: number;
  right: number;
} {
  const grow = (side: number | undefined) => (side === undefined ? 0 : Math.max(0, (touchTarget - side) / 2));
  const vertical = grow(size.height);
  const horizontal = grow(size.width);
  return { top: vertical, bottom: vertical, left: horizontal, right: horizontal };
}

/** Vertical hitSlop for the Mise control heights; width is the caller's to add. */
export const hitSlop = {
  /** 40px control → 44 */
  control: hitSlopTo44({ height: height.control }),
  /** 32px compact control → 44 */
  controlSm: hitSlopTo44({ height: height.controlSm }),
  /** 36px dense row → 44 */
  rowDense: hitSlopTo44({ height: height.rowDense }),
} as const;

/** A colour with an alpha, for tints of the palette (Notice's 8% tint, a category tint, the scrim, an error ring). Takes `#rrggbb`. */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`withAlpha: not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** `fg` laid over `bg` at `alpha`, as a solid #rrggbb. For a fill that must not show what is behind it. */
export function blend(fg: string, bg: string, alpha: number): string {
  const rgb = (hex: string) => {
    const m = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!m) throw new Error(`blend: not a #rrggbb colour: ${hex}`);
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [f, b] = [rgb(fg), rgb(bg)];
  return `#${f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * R24.11 (web#630): a primary (tomato) button draws a 15px caps label, still
 * 40px tall. Every other button label stays at the 11px label size. 15px is the
 * card-title size in tokens.css; its tracking is looser than R2.2's .12em
 * eyebrow so a long label such as "ADD TO BAG · $12.40" still fits beside a stepper.
 */
export const primaryLabel = { fontSize: 15, letterSpacing: 0.06, lineHeight: 20 } as const;

/**
 * Control colour is pine (decision 4 of 51EAT-430, Mise R1 and R8.3): the Switch
 * on-state, checkboxes, the focus ring and Android's accent. Tomato stays the
 * one primary action and errors. This replaces Phase 1's tomato accent.
 */
export const control = {
  accent: palette.pine,
  /** R8.3: the ring is 3px. The width is in the rules, not in tokens.css. */
  focusRingWidth: 3,
  /**
   * The halo of a ring drawn OUTSIDE a box: TextField's box (beside a solid pine border) and a
   * focused Button. 45% pine, from tokens.css (R8.3).
   */
  focusRingColor: focus.ring,
  /**
   * The ring of a bare TextInput, drawn INSIDE the input over its own border (iOS outline,
   * Android overlay), at full strength: pine, or tomato when the field has an error. At 45% an inset
   * band only tinted the tan border olive and read as neither pine nor tomato; TextField's solid
   * border plus halo already read clearly, so those stay as they are.
   */
  focusRingInsetColor: palette.pine,
  focusRingInsetErrorColor: palette.tomato,
  /**
   * The halo of TextField's box when it has an error: tomato at the same 45% as the pine halo.
   * Error wins over focus, so the red border is not covered and the field still reads as invalid.
   */
  focusRingErrorColor: withAlpha(palette.tomato, 0.45),
  /**
   * Android's off track for a Switch: ink-2 laid over paper as a solid. Fleece-strong
   * left a milk thumb at 2.0:1; ink-3 at 2.3:1. This is 4.1:1 against the thumb and 4.4:1
   * against a paper card, over the 3:1 non-text minimum. iOS keeps fleece-strong.
   */
  switchOffTrackAndroid: blend(palette.stone, surfaces.paper, 0.72),
  /**
   * A disabled primary button: tomato at 50% over milk, as a solid, with a milk
   * label. It keeps the action's colour and is plainly unavailable. Label contrast is
   * 2.1:1, which WCAG exempts for disabled controls; the button is also announced as disabled.
   */
  disabledPrimary: blend(palette.tomato, palette.milk, 0.5),
} as const;

/**
 * Android elevation for the one Mise shadow, the overlay layer (R3.4).
 * Mise has no elevation scale. 12 is a judgement call at the closest platform
 * shadow to `0 12px 32px`. It has not been checked on a device yet: the step 2a
 * emulator screenshots confirm it or change it.
 */
export const elevation = {
  overlay: 12,
} as const;

type ShadowToken = { offsetX: number; offsetY: number; blur: number; spread: number; color: string };

/**
 * A CSS box shadow as a React Native style. CSS blur is twice the Gaussian
 * sigma and iOS's shadowRadius is the sigma, so shadowRadius = blur / 2.
 * React Native has no spread, so a token with one is refused. Android draws
 * from `elevation` and ignores the offset and radius; pass the elevation that
 * matches (see `elevation`).
 */
export function shadowStyle(token: ShadowToken, androidElevation: number): ViewStyle {
  if (token.spread !== 0) throw new Error('shadowStyle: React Native has no shadow spread');
  return {
    shadowColor: token.color,
    shadowOffset: { width: token.offsetX, height: token.offsetY },
    shadowOpacity: 1,
    shadowRadius: token.blur / 2,
    elevation: androidElevation,
  };
}

/** Ready-made style for the overlay layer: sheets, menus, toasts. */
export const overlayShadow = shadowStyle(shadow.overlay, elevation.overlay);

/**
 * The names the apps register with expo-font. React Native picks a custom font
 * by the registered name of one face, not by family plus weight, so each face
 * is its own entry. Both apps already register the display and body names; the
 * fonts themselves stay in the apps (Gunterz is licensed, Crimson Pro comes from
 * @expo-google-fonts/crimson-pro). The accent face is Instrument Serif italic,
 * from @expo-google-fonts/instrument-serif, for one or two accent words inside a
 * Gunterz headline only (R2.1). Only the consumer app registers it so far.
 */
export const fonts = {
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
  accent: {
    regularItalic: 'InstrumentSerif_400Regular_Italic',
  },
} as const;

/** Whether a registered face belongs to the web family named in tokens.css. Used by the tests to catch the web renaming a family. */
export function isFaceOfWebFamily(face: string, role: keyof typeof webFontFamily): boolean {
  return face.replace(/[ _-]/g, '').startsWith(webFontFamily[role].replace(/[ _-]/g, ''));
}

/** Motion: Mise durations (R6.1) apply to custom animation only; native sheet, stack and tab transitions stay the platform's. */
export const motionDuration = duration;

/** The scrim behind a modal sheet: stone, so it stays in the palette (R1.4 allows a dark scrim only over hero photography, and a modal is the other place a screen has to dim). */
export const scrim = withAlpha(palette.stone, 0.4);

/**
 * The native tab bar's height, for placing something above it from the root
 * (a toast). iOS's is the system 49; Android's is Material 3's 80. Neither is a
 * Mise value: Mise has no tab bar on phones (R12.1 amendment, question 4).
 */
export const tabBarHeight = { ios: 49, android: 80 } as const;

/** How long a toast stays: R14.1's UNDO toast is 8s; a plain confirmation keeps the consumer app's 2.6s. */
export const toastDuration = { plain: 2600, withAction: 8000 } as const;

/** Spacing between a toast and whatever it floats above. Mise spacing is multiples of 4 (R3.1). */
export const toastGap = 16;

/** The gap between a toast's bottom edge and the top edge of the view it is anchored above (`showToast`'s `anchor`). Multiple of 4 (R3.1). */
export const toastAnchorGap = 8;

/** How long a toast waits for its anchor to be measured before it shows at the default position, in ms. */
export const toastAnchorTimeout = 250;
