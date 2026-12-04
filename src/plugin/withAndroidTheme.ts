// Android's AppCompat theme (Theme.AppCompat.DayNight) has no accent colour, so
// everything the system draws takes Material's teal: Alert.alert buttons, the
// text cursor and selection handles, Switch and checkbox tints, date and time
// pickers. This points them at Mise's control colour, pine (decision 4 of
// 51EAT-430; Mise R1 and R8.3), replacing Phase 1's tomato in both apps.
//
// Reconciled from business-app plugins/android-theme.js (sets the AppCompat and
// the android: attributes) and app plugins/withAndroidAccent.js (assignStylesValue
// on the app theme group, and windowLightStatusBar). It edits only the generated
// android/ project, never JS, so an app's fingerprint config may ignore it.
import { AndroidConfig, withAndroidStyles, type ConfigPlugin } from 'expo/config-plugins';
import { control } from '../mobile';

export type AndroidThemeOptions = {
  /** Dark status bar icons, so the clock and battery read on the milk chrome. Default true. */
  lightStatusBar?: boolean;
};

/** The theme items the plugin writes, in the order it writes them. */
export function androidThemeItems(options: AndroidThemeOptions = {}): [name: string, value: string][] {
  return [
    ['colorAccent', control.accent],
    ['colorControlActivated', control.accent],
    ['android:colorAccent', control.accent],
    ['android:colorControlActivated', control.accent],
    ['android:windowLightStatusBar', String(options.lightStatusBar ?? true)],
  ];
}

/** Writes the items into AppTheme's group of a styles.xml resource. Running it twice leaves one item per name. */
export function applyAndroidTheme(
  styles: AndroidConfig.Resources.ResourceXML,
  options: AndroidThemeOptions = {},
): AndroidConfig.Resources.ResourceXML {
  const parent = AndroidConfig.Styles.getAppThemeGroup();
  return androidThemeItems(options).reduce(
    (resource, [name, value]) => AndroidConfig.Styles.assignStylesValue(resource, { add: true, parent, name, value }),
    styles,
  );
}

const withAndroidTheme: ConfigPlugin<AndroidThemeOptions | void> = (config, options) =>
  withAndroidStyles(config, (c) => {
    c.modResults = applyAndroidTheme(c.modResults, options ?? {});
    return c;
  });

export default withAndroidTheme;
