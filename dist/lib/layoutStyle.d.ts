import { type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
/**
 * Splits a style into the keys that place the box (margins, flex, self-alignment,
 * position and offsets, width, min and max width, zIndex) and everything else.
 * Height stays with the rest: the wrapper takes its height from the control inside it.
 */
export declare function splitLayoutStyle(style: StyleProp<TextStyle>): {
    outer: ViewStyle;
    inner: TextStyle;
};
