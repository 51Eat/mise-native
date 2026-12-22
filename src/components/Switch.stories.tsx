// The platform draws a switch's pressed and focus states, so the stories cover
// Rest (off), Selected (on) and Disabled.
import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Sheet } from '../../workbench/kit';
import { fonts } from '../mobile';
import { fontSize, ink } from '../tokens.generated';
import { Switch } from './Switch';

const meta = {
  title: 'C6/Switch',
  component: Switch,
  args: { value: false, disabled: false },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

function Labelled({ label, value: initial, disabled }: { label: string; value: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch value={value} onValueChange={setValue} disabled={disabled} />
    </View>
  );
}

export const Rest: Story = { render: () => <Labelled label="Take orders" value={false} /> };
export const Selected: Story = { render: () => <Labelled label="Take orders" value /> };
export const Disabled: Story = {
  render: () => (
    <Sheet>
      <Labelled label="Off, disabled" value={false} disabled />
      <Labelled label="On, disabled" value disabled />
    </Sheet>
  ),
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  label: { fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 },
});
