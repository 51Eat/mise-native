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
/**
 * Whether the keys that moved to a wrapper make it grow in its parent (`flex` or `flexGrow` above 0,
 * or a `flexBasis`). The control inside then has to fill the wrapper, or it would stay at its own
 * size: a multiline note given `flex: 1` to fill a column would stop filling it.
 */
export declare function growsInParent(outer: ViewStyle): boolean;
