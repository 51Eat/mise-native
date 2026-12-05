import { StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

/** The keys that place a box in its parent. When a control is wrapped, these go on the wrapper. */
const OUTER_KEYS = new Set([
  'margin',
  'marginHorizontal',
  'marginVertical',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginStart',
  'marginEnd',
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'start',
  'end',
  'inset',
  'insetHorizontal',
  'insetVertical',
  'width',
  'minWidth',
  'maxWidth',
  'zIndex',
]);

/**
 * Splits a style into the keys that place the box (margins, flex, self-alignment,
 * position and offsets, width, min and max width, zIndex) and everything else.
 * Height stays with the rest: the wrapper takes its height from the control inside it.
 */
export function splitLayoutStyle(style: StyleProp<TextStyle>): { outer: ViewStyle; inner: TextStyle } {
  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) (OUTER_KEYS.has(key) ? outer : inner)[key] = value;
  return { outer: outer as ViewStyle, inner: inner as TextStyle };
}

/**
 * Whether the keys that moved to a wrapper make it grow in its parent (`flex` or `flexGrow` above 0,
 * or a `flexBasis`). The control inside then has to fill the wrapper, or it would stay at its own
 * size: a multiline note given `flex: 1` to fill a column would stop filling it.
 */
export function growsInParent(outer: ViewStyle): boolean {
  const { flex, flexGrow, flexBasis } = outer;
  return (typeof flex === 'number' && flex > 0) || (typeof flexGrow === 'number' && flexGrow > 0) || (flexBasis !== undefined && flexBasis !== 'auto');
}
