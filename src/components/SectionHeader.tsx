// A section title with an optional action at the right. The title is the Mise
// section/card title (15px, R2.2); the action is the shared Button's compact
// text variant, so it gets pressed, focus and the 44px target from there.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts } from '../mobile';
import { fontSize, ink } from '../tokens.generated';
import { Button } from './Button';

export interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({ title, action, style }: SectionHeaderProps) {
  return (
    <View style={[styles.row, style]}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {action ? <Button label={action.label} onPress={action.onPress} variant="text" size="compact" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1, fontFamily: fonts.display.bold, fontSize: fontSize.cardTitle, color: ink.ink1 },
});
