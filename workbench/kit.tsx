// Layout for stories that show several specimens at once. Workbench only: it
// never reaches the package.
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../src/mobile';
import { fontSize, ink, palette } from '../src/tokens.generated';

/** A scrolling column of specimens. */
export function Sheet({ children }: { children: ReactNode }) {
  return <ScrollView contentContainerStyle={styles.sheet}>{children}</ScrollView>;
}

/** One specimen with its name above it. `inverse` puts it on stone, for parts drawn on an inverse surface. */
export function Specimen({ label, inverse, children }: { label: string; inverse?: boolean; children: ReactNode }) {
  return (
    <View style={styles.specimen}>
      <Text style={styles.label}>{label}</Text>
      <View style={inverse && styles.inverse}>{children}</View>
    </View>
  );
}

/** A plain line of explanation inside a story. */
export function Note({ children }: { children: ReactNode }) {
  return <Text style={styles.note}>{children}</Text>;
}

const styles = StyleSheet.create({
  sheet: { gap: 16, paddingBottom: 32 },
  specimen: { gap: 6 },
  label: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, color: ink.ink2 },
  inverse: { alignSelf: 'stretch', padding: 12, borderRadius: 8, backgroundColor: palette.stone },
  note: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 18, color: ink.ink2 },
});
