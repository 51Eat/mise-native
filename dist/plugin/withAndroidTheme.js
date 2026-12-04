"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.androidThemeItems = androidThemeItems;
exports.applyAndroidTheme = applyAndroidTheme;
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
const config_plugins_1 = require("expo/config-plugins");
const mobile_1 = require("../mobile");
/** The theme items the plugin writes, in the order it writes them. */
function androidThemeItems(options = {}) {
    return [
        ['colorAccent', mobile_1.control.accent],
        ['colorControlActivated', mobile_1.control.accent],
        ['android:colorAccent', mobile_1.control.accent],
        ['android:colorControlActivated', mobile_1.control.accent],
        ['android:windowLightStatusBar', String(options.lightStatusBar ?? true)],
    ];
}
/** Writes the items into AppTheme's group of a styles.xml resource. Running it twice leaves one item per name. */
function applyAndroidTheme(styles, options = {}) {
    const parent = config_plugins_1.AndroidConfig.Styles.getAppThemeGroup();
    return androidThemeItems(options).reduce((resource, [name, value]) => config_plugins_1.AndroidConfig.Styles.assignStylesValue(resource, { add: true, parent, name, value }), styles);
}
const withAndroidTheme = (config, options) => (0, config_plugins_1.withAndroidStyles)(config, (c) => {
    c.modResults = applyAndroidTheme(c.modResults, options ?? {});
    return c;
});
exports.default = withAndroidTheme;
