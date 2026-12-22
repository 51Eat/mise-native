// Mise tag (C6): a quiet label for what something is, such as "Certified
// organic" or "Bakery". Status (open, closed, draft) is StatusPill's. A tag has
// no dot, no fill and no press. Web's mise/ui/Tag.vue is the other half.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, palette, radius, surfaces } from '../tokens.generated';

/** An attribute is drawn in olive, a category in cider (R1: "tag text" and "category tag"). */
export type TagTone = 'attribute' | 'category';

export interface TagProps {
  label: string;
  tone?: TagTone;
  style?: StyleProp<ViewStyle>;
}

const TEXT_COLOR: Record<TagTone, string> = {
  attribute: palette.olive,
  category: palette.cider,
};

export function Tag({ label, tone = 'attribute', style }: TagProps) {
  return (
    <View style={[styles.tag, style]}>
      <Text style={[styles.label, { color: TEXT_COLOR[tone] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: surfaces.borderStrong,
    borderRadius: radius.pill,
  },
  label: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 18 },
});
