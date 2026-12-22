// Mise Metric tile (C6), the dashboard atom: a caps label, a Gunterz Black
// value, and a line under it, either a delta with its comparison period or a
// plain hint. Numbers follow C8 / R7.6: a comma at four digits, always tabular.
// A rise is pine; flat and down are grey, never red (R1.3).
//
// It reports and is not pressed, so its only C9 states are Rest and Working
// (loading): the label stays and skeleton bars stand in for the numbers (R19.4).
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, ink, palette, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';
import { SkeletonBox } from './SkeletonBox';

export type MetricTileProps = {
  /** What is counted: "Profile views". Drawn in capitals whatever case it is written in. */
  label: string;
  /** A number is a count and gets its commas here; a string, such as "$1,240.00", is drawn as written. */
  value: number | string;
  /** A plain line for a tile with no delta: "Last 24 hours". */
  hint?: string;
  /** Loading: the label stays, and the value and the line under it become skeleton bars. */
  working?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
} & (
  | {
      /** Percent change: 12 is up 12%, -3 is down 3%, 0 is flat. Leave it out when there is nothing to compare. */
      delta?: number;
      /** The period the delta is measured against: "vs last week". Drawn only beside a delta. */
      comparison: string;
    }
  | { delta?: never; comparison?: never }
);

// Icons, not ↑ → ↓: Crimson Pro has no arrow glyphs.
const ARROW = { up: 'arrow.up', flat: 'arrow.right', down: 'arrow.down' } as const;
const SPOKEN = { up: 'up', flat: 'no change,', down: 'down' } as const;

/** A delta to one decimal, with its direction. The direction follows what is shown, so 0.04 is flat, not "↑ 0%". */
function readDelta(delta: number) {
  const size = Math.round(Math.abs(delta) * 10) / 10;
  const direction = size === 0 ? 'flat' : delta > 0 ? 'up' : 'down';
  return { direction, percent: `${size.toLocaleString('en-US')}%` } as const;
}

export function MetricTile({ label, value, delta, comparison, hint, working = false, style, testID }: MetricTileProps) {
  const shown = typeof value === 'number' ? value.toLocaleString('en-US') : value;
  // A percent change against zero is NaN or ±Infinity: nothing to compare.
  const change = delta === undefined || !Number.isFinite(delta) ? null : readDelta(delta);
  const spoken = working
    ? [label, 'loading']
    : [label, shown, change ? `${SPOKEN[change.direction]} ${change.percent} ${comparison}` : hint];

  return (
    <View
      accessible
      accessibilityLabel={spoken.filter(Boolean).join(', ')}
      accessibilityState={{ busy: working }}
      style={[styles.tile, style]}
      testID={testID}
    >
      <Text style={styles.label}>{label}</Text>
      {working ? (
        <>
          <View style={[styles.valueRow, styles.bar]}>
            <SkeletonBox width="55%" height={fontSize.metric - 6} borderRadius={radius.control} />
          </View>
          {/* Not gated on `delta`: callers pass `comparison` up front, and `delta` arrives with the data. */}
          {comparison || hint ? (
            <View style={[styles.lineRow, styles.bar]}>
              <SkeletonBox width="80%" height={fontSize.meta - 4} borderRadius={radius.control} />
            </View>
          ) : null}
        </>
      ) : (
        <>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.value, styles.valueRow]}>
            {shown}
          </Text>
          {change ? (
            <View style={[styles.lineRow, styles.delta]}>
              <View style={styles.arrow}>
                <Icon name={ARROW[change.direction]} size={fontSize.meta} tintColor={change.direction === 'up' ? palette.pine : ink.ink3} />
              </View>
              <Text style={[styles.line, styles.deltaText]}>
                <Text style={change.direction === 'up' && styles.up}>{change.percent}</Text>
                {` ${comparison}`}
              </Text>
            </View>
          ) : hint ? (
            <Text style={[styles.line, styles.lineRow]}>{hint}</Text>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // A canvas card: hairline border, no resting shadow (R3.4).
  tile: {
    backgroundColor: surfaces.paper,
    borderColor: surfaces.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 16,
  },
  label: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    lineHeight: 16,
    textTransform: 'uppercase',
    color: ink.ink2,
  },
  value: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.metric,
    fontVariant: ['tabular-nums'],
    color: ink.ink1,
  },
  line: {
    fontFamily: fonts.body.regular,
    fontSize: fontSize.meta,
    fontVariant: ['tabular-nums'],
    color: ink.ink3,
  },
  up: { color: palette.pine },
  // The rows are shared with the Working bars, so a tile keeps its height when its numbers arrive.
  // Gunterz's ascender and descender add up to 1.5em. In a shorter line iOS trims the top,
  // and a 30px digit needs 37.
  valueRow: { marginTop: 8, height: 40, lineHeight: 40 },
  lineRow: { marginTop: 4, minHeight: 20, lineHeight: 20 },
  bar: { justifyContent: 'center' },
  delta: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  // As tall as the text's first line, so the arrow stays beside it when the period wraps.
  arrow: { height: 20, justifyContent: 'center' },
  deltaText: { flexShrink: 1, lineHeight: 20 },
});
