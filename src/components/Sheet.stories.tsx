// C7 Sheet: SheetModal, a sheet a screen opens itself, and sheetOptions, the
// options for a sheet that is its own expo-router route.
import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Note, Sheet as Column, Specimen } from '../../workbench/kit';
import { fonts } from '../mobile';
import { fontSize, ink, surfaces } from '../tokens.generated';
import { Button } from './Button';
import { SheetModal, sheetOptions } from './Sheet';
import { TextField } from './TextField';

const meta = {
  title: 'C7/Sheet',
  component: SheetModal,
  args: { children: null },
} satisfies Meta<typeof SheetModal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens on load; the button opens it again after it is closed. */
function PageSheet() {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <View>
      <Button label="Open sheet" onPress={() => setOpen(true)} />
      <SheetModal visible={open} onRequestClose={close}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Button label="Cancel" variant="text" size="compact" onPress={close} />
            <Text style={styles.title}>Edit hours</Text>
            <Button label="Save" variant="text" size="compact" onPress={close} />
          </View>
          <View style={styles.body}>
            <Column>
              <TextField label="Opens" defaultValue="8:00 AM" />
              <TextField label="Closes" defaultValue="6:00 PM" help="Shown on your page as Open or Closed." />
            </Column>
          </View>
        </View>
      </SheetModal>
    </View>
  );
}

// Variants.
export const PageSheetStory: Story = { name: 'Page sheet', render: () => <PageSheet /> };
/** A routed sheet is drawn by the navigator, so this shows the options it passes on this platform. */
export const RoutedSheet: Story = {
  name: 'Routed sheet',
  render: () => (
    <Column>
      <Specimen label={`sheetOptions([0.5, 1]) on ${Platform.OS}`}>
        <Text style={styles.code}>{JSON.stringify(sheetOptions([0.5, 1]), null, 2)}</Text>
      </Specimen>
      <Note>iOS presents a form sheet with its grabber. Android has no form sheet with a header, so it presents a modal screen.</Note>
    </Column>
  ),
};

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: surfaces.page },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: surfaces.border,
    marginBottom: 16,
  },
  body: { flex: 1, paddingHorizontal: 16 },
  title: { fontFamily: fonts.display.bold, fontSize: fontSize.cardTitle, color: ink.ink1 },
  code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 13, color: ink.ink1 },
});
