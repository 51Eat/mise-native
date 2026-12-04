import { AndroidConfig } from 'expo/config-plugins';
import { applyAndroidTheme, androidThemeItems } from '../plugin/withAndroidTheme';

const PINE = '#4a6843';
const TOMATO = '#B84328';

/** What expo prebuild's template writes: the app theme, with no accent. */
function templateStyles(extra: { $: { name: string }; _: string }[] = []): AndroidConfig.Resources.ResourceXML {
  return {
    resources: {
      style: [
        {
          $: { name: 'AppTheme', parent: 'Theme.AppCompat.DayNight.NoActionBar' },
          item: [{ $: { name: 'android:textColor' }, _: '@android:color/black' }, ...extra],
        },
      ],
    },
  } as AndroidConfig.Resources.ResourceXML;
}

const itemsOf = (styles: AndroidConfig.Resources.ResourceXML) =>
  Object.fromEntries(
    (styles.resources.style as any[]).find((s) => s.$.name === 'AppTheme').item.map((i: any) => [i.$.name, i._]),
  );

describe('Android theme plugin', () => {
  test('the accent items are pine, never tomato', () => {
    const items = androidThemeItems();
    expect(items.map(([n]) => n)).toEqual([
      'colorAccent',
      'colorControlActivated',
      'android:colorAccent',
      'android:colorControlActivated',
      'android:windowLightStatusBar',
    ]);
    for (const [name, value] of items.filter(([n]) => /accent|activated/i.test(n))) {
      expect([name, value.toLowerCase()]).toEqual([name, PINE]);
    }
  });

  test('writes them into AppTheme and leaves its other items', () => {
    const out = itemsOf(applyAndroidTheme(templateStyles()));
    expect(out).toEqual({
      'android:textColor': '@android:color/black',
      colorAccent: PINE,
      colorControlActivated: PINE,
      'android:colorAccent': PINE,
      'android:colorControlActivated': PINE,
      'android:windowLightStatusBar': 'true',
    });
  });

  test('replaces a Phase 1 tomato accent, and running twice leaves one item per name', () => {
    const phase1 = templateStyles([
      { $: { name: 'colorAccent' }, _: TOMATO },
      { $: { name: 'android:colorControlActivated' }, _: TOMATO },
    ]);
    const twice = applyAndroidTheme(applyAndroidTheme(phase1));
    const theme = (twice.resources.style as any[]).find((s) => s.$.name === 'AppTheme');
    const names: string[] = theme.item.map((i: any) => i.$.name);
    expect(new Set(names).size).toBe(names.length);
    expect(itemsOf(twice).colorAccent).toBe(PINE);
    expect(itemsOf(twice)['android:colorControlActivated']).toBe(PINE);
  });

  test('lightStatusBar: false turns the status bar flag off', () => {
    expect(itemsOf(applyAndroidTheme(templateStyles(), { lightStatusBar: false }))['android:windowLightStatusBar']).toBe('false');
  });
});
