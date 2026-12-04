import { AndroidConfig, type ConfigPlugin } from 'expo/config-plugins';
export type AndroidThemeOptions = {
    /** Dark status bar icons, so the clock and battery read on the milk chrome. Default true. */
    lightStatusBar?: boolean;
};
/** The theme items the plugin writes, in the order it writes them. */
export declare function androidThemeItems(options?: AndroidThemeOptions): [name: string, value: string][];
/** Writes the items into AppTheme's group of a styles.xml resource. Running it twice leaves one item per name. */
export declare function applyAndroidTheme(styles: AndroidConfig.Resources.ResourceXML, options?: AndroidThemeOptions): AndroidConfig.Resources.ResourceXML;
declare const withAndroidTheme: ConfigPlugin<AndroidThemeOptions | void>;
export default withAndroidTheme;
