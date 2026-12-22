// Mise C12 "offline": the device has no connection. Notice's shape (3px edge,
// tint, radius 0 8 8 0) in quiet ink instead of tomato, because nothing the
// person did has failed.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts, withAlpha } from '../mobile';
import { fontSize, ink, palette, radius } from '../tokens.generated';
import { Button } from './Button';
import { Icon } from './Icon';
import { NOTICE_EDGE } from './Notice';

export interface OfflineProps {
  /** What still works and what is stale: "You're offline. Saved spots still work; the map is a few hours stale." */
  message: string;
  /** Adds RETRY. */
  onRetry?: () => void;
  /** The retry is under way: the button reads RETRYING and ignores presses. */
  retrying?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Offline({ message, onRetry, retrying, style }: OfflineProps) {
  return (
    <View accessibilityRole="summary" accessibilityLiveRegion="polite" style={[styles.box, style]}>
      {/* A view, not borderLeftWidth, for the reason in Notice. */}
      <View testID="offline-edge" style={styles.edge} />
      <Icon name="wifi.slash" fallback="wifi_off" style={styles.icon} tintColor={ink.ink3} />
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Button label="Retry" workingLabel="Retrying" working={retrying} onPress={onRetry} variant="text" size="compact" style={styles.retry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    paddingLeft: 16 + NOTICE_EDGE,
    paddingRight: 16,
    borderTopRightRadius: radius.surface,
    borderBottomRightRadius: radius.surface,
    backgroundColor: withAlpha(palette.stone, 0.06),
  },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: NOTICE_EDGE, backgroundColor: ink.ink3 },
  // Centred on the message's first 22px line.
  icon: { width: 16, height: 16, marginTop: 3 },
  message: { flex: 1, fontFamily: fonts.body.regular, fontSize: fontSize.body, lineHeight: 22, color: ink.ink2 },
  // The text button's own padding would set its label further in than the message.
  retry: { alignSelf: 'center', marginRight: -8 },
});
