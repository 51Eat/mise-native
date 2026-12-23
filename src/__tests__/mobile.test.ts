import { control, elevation, fonts, hitSlop, hitSlopTo44, isFaceOfWebFamily, overlayShadow, shadow, shadowStyle, touchTarget } from '../index';

describe('hitSlop', () => {
  test('grows a control to the 44px touch target, half on each side', () => {
    expect(hitSlopTo44({ height: 32 })).toEqual({ top: 6, bottom: 6, left: 0, right: 0 });
    expect(hitSlopTo44({ height: 40, width: 30 })).toEqual({ top: 2, bottom: 2, left: 7, right: 7 });
  });

  test('a side already at 44 gets none, and a bigger one is not shrunk', () => {
    expect(hitSlopTo44({ height: 44, width: 60 })).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
  });

  test('the Mise control heights reach 44 exactly', () => {
    expect(touchTarget).toBe(44);
    expect(hitSlop.control.top * 2 + 40).toBe(44);
    expect(hitSlop.controlSm.top * 2 + 32).toBe(44);
    expect(hitSlop.rowDense.top * 2 + 36).toBe(44);
  });
});

describe('overlay shadow', () => {
  test('0 12px 32px rgba(35,29,25,.18) becomes iOS sigma 16 plus Android elevation', () => {
    expect(overlayShadow).toEqual({
      shadowColor: 'rgba(35, 29, 25, 0.18)',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 1,
      shadowRadius: 16,
      elevation: elevation.overlay,
    });
  });

  test('refuses a spread, which React Native cannot draw', () => {
    expect(() => shadowStyle({ ...shadow.overlay, spread: 2 }, 4)).toThrow(/spread/);
  });
});

test('control colour is pine, not tomato', () => {
  expect(control.accent).toBe('#4a6843');
  expect(control.focusRingWidth).toBe(3);
  expect(control.focusRingColor).toBe('rgba(74, 104, 67, 0.45)');
});

test('font names are the ones both apps register with expo-font', () => {
  expect(Object.values(fonts.display)).toContain('Gunterz-Bold');
  expect(Object.values(fonts.display)).toContain('Gunterz-Black');
  expect(Object.values(fonts.body)).toContain('CrimsonPro_400Regular');
  expect(Object.values(fonts.body)).toContain('CrimsonPro_600SemiBold');
  for (const face of Object.values(fonts.display)) expect(isFaceOfWebFamily(face, 'display')).toBe(true);
  for (const face of Object.values(fonts.body)) expect(isFaceOfWebFamily(face, 'body')).toBe(true);
  expect(fonts.accent.regularItalic).toBe('InstrumentSerif_400Regular_Italic');
  expect(isFaceOfWebFamily(fonts.accent.regularItalic, 'accent')).toBe(true);
  expect(isFaceOfWebFamily('CrimsonPro_400Regular', 'display')).toBe(false);
});
