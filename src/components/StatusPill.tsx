// Mise status pill (§5): a dot and a caps word. Status is never colour alone
// (R1.2), so the word always shows, and it is drawn in ink-1: cider and olive
// text on milk fail 4.5:1 at this size, so the dot carries the colour.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, ink, radius } from '../tokens.generated';
import { toneColor, type Tone } from './Tone';

export interface StatusPillProps {
  /** The word: Open, Closed, Closing in 30 min, Draft, New, Needs price. */
  label: string;
  tone: Tone;
  style?: StyleProp<ViewStyle>;
}

/** The dot is 8px: round, and half a body line of text 11px high. */
const DOT = 8;

export function StatusPill({ label, tone, style }: StatusPillProps) {
  return (
    <View accessible accessibilityLabel={label} style={[styles.pill, style]}>
      <View style={[styles.dot, { backgroundColor: toneColor[tone] }]} />
      <Text style={styles.word}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6 },
  dot: { width: DOT, height: DOT, borderRadius: radius.pill },
  word: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    textTransform: 'uppercase',
    color: ink.ink1,
  },
});
