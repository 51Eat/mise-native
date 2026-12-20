// Mise Notice (§5): a 3px left edge and an 8% tint of the same colour, radius
// 0 8px 8px 0. Tomato = error, cider = attention, pine = confirmation,
// olive = explanation. The text is ink-1 on the tint, not the tone colour
// (cider on a cider tint is 3.3:1, R8.2), so the edge carries the colour.
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts, withAlpha } from '../mobile';
import { fontSize, ink, radius } from '../tokens.generated';
import { Button } from './Button';
import { toneColor, type Tone } from './Tone';

export interface NoticeProps {
  /** Default 'error'. */
  tone?: Exclude<Tone, 'inert'>;
  /** A heading above the message, for a notice that says more than one line. Drawn in caps. */
  title?: string;
  /** What happened and what to do: "We couldn't save your hours. Nothing was lost — try again in a moment." */
  message?: string;
  children?: ReactNode;
  /** One link-style action, such as TRY AGAIN. */
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}

/** The edge is 3px and the tint 8%, both from Mise §5. */
export const NOTICE_EDGE = 3;
export const NOTICE_TINT = 0.08;

export function Notice({ tone = 'error', title, message, children, action, style }: NoticeProps) {
  const color = toneColor[tone];
  return (
    <View
      // Only an error interrupts a screen reader; the rest wait to be read.
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'}
      style={[styles.box, { backgroundColor: withAlpha(color, NOTICE_TINT) }, style]}
    >
      {/* The edge is its own view, not borderLeftWidth: iOS draws a left-only
          border on a view with rounded corners as a stretched bitmap, which
          smears the edge colour along the top and bottom. */}
      <View testID="notice-edge" style={[styles.edge, { backgroundColor: color }]} />
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {children}
      {action ? (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} variant="text" size="compact" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: 4,
    paddingVertical: 12,
    paddingLeft: 16 + NOTICE_EDGE,
    paddingRight: 16,
    borderTopRightRadius: radius.surface,
    borderBottomRightRadius: radius.surface,
  },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: NOTICE_EDGE },
  title: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    textTransform: 'uppercase',
    color: ink.ink1,
  },
  message: { fontFamily: fonts.body.regular, fontSize: fontSize.body, lineHeight: 22, color: ink.ink1 },
  action: { alignItems: 'flex-start', marginLeft: -12 },
});
