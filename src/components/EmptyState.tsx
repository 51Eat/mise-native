// Mise empty state (§5): art, a caps title naming what is missing, one
// sentence saying why it matters, one action. Never a blank panel, never
// "No data".
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, height, ink, palette } from '../tokens.generated';
import { Button, type ButtonVariant } from './Button';
import { Icon } from './Icon';

export interface EmptyStateProps {
  /** An SF Symbol name, drawn as the art. Ignored when `art` is given. */
  icon?: string;
  /** The art itself, when a symbol will not do. */
  art?: ReactNode;
  /** Names what is missing: "No cards saved". Drawn in caps. */
  title: string;
  /** One sentence on why it matters. */
  subtitle?: string;
  /** The one action. `variant` defaults to 'primary'; use 'outline' where the screen already has a primary. */
  action?: { label: string; onPress: () => void; variant?: Extract<ButtonVariant, 'primary' | 'outline'> };
}

export function EmptyState({ icon, art, title, subtitle, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {art ?? (icon ? <Icon name={icon} style={styles.icon} tintColor={palette.fleece} /> : null)}
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {action ? (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} variant={action.variant ?? 'primary'} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  icon: { width: height.row, height: height.row },
  title: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.cardTitle,
    letterSpacing: fontSize.cardTitle * 0.06,
    textTransform: 'uppercase',
    textAlign: 'center',
    color: ink.ink1,
  },
  // Full width, not the measured width: on Android, centring a Crimson Pro line
  // by its own measured width can come up short and drop the last word.
  subtitle: { alignSelf: 'stretch', fontFamily: fonts.body.regular, fontSize: fontSize.body, lineHeight: 24, textAlign: 'center', color: ink.ink2 },
  action: { marginTop: 4 },
});
