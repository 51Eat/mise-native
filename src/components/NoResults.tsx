// Mise C12 "no results": things exist, and this search or filter found none of
// them, so it always offers a way out (R15.5). C6 EmptyState is the other case,
// nothing existing yet: that one is centred with art; this one is a dashed card
// with none (§0b gives art to "nothing yet" only, and web draws none here).
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, ink, radius, surfaces } from '../tokens.generated';
import { Button } from './Button';
import type { EmptyStateProps } from './EmptyState';

/** EmptyState's action, which here can also be Working while the wider search loads. */
export type NoResultsAction = NonNullable<EmptyStateProps['action']> & {
  working?: boolean;
  /** Shown instead of `label` while working: WIDEN TO 25 MI → WIDENING. */
  workingLabel?: string;
};

export interface NoResultsProps {
  /** Names the search or filter that found nothing: "Nothing open in Valatie right now". Drawn in caps. */
  title: string;
  /** One sentence on what the way out would find: "Widen to 25 miles and there are eleven." */
  message?: string;
  /** The way out: drop the filter, widen the distance, clear the search. `variant` defaults to 'primary'. */
  action: NoResultsAction;
  /** A second way out, drawn as an outline button. */
  secondaryAction?: Omit<NoResultsAction, 'variant'>;
  style?: StyleProp<ViewStyle>;
}

export function NoResults({ title, message, action, secondaryAction, style }: NoResultsProps) {
  return (
    <View style={[styles.card, style]}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.actions}>
        <Button {...action} variant={action.variant ?? 'primary'} size="compact" />
        {secondaryAction ? <Button {...secondaryAction} variant="outline" size="compact" /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: surfaces.borderStrong,
    borderRadius: radius.card,
    backgroundColor: surfaces.paper,
  },
  title: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.cardTitle,
    letterSpacing: fontSize.cardTitle * 0.02,
    lineHeight: 20,
    textTransform: 'uppercase',
    color: ink.ink1,
  },
  message: { fontFamily: fonts.body.regular, fontSize: fontSize.body, lineHeight: 22, color: ink.ink2 },
  // R24.5: 32px buttons that wrap need 12 between the rows so their 44px targets don't overlap.
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 12, marginTop: 4 },
});
