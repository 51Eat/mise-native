import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { MetricTile, type MetricTileProps } from './MetricTile';

const meta = {
  title: 'C6/Metric tile',
  component: MetricTile,
  args: { label: 'Profile views', value: 1284, delta: 12, comparison: 'vs last week', working: false },
} satisfies Meta<typeof MetricTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two up, as C6 draws the dashboard on a narrow column. */
function Grid({ working }: { working?: boolean }) {
  const tiles: MetricTileProps[] = [
    { label: 'Profile views', value: 1284, delta: 12, comparison: 'vs last week' },
    { label: 'Saves', value: 96, delta: 0, comparison: 'vs last week' },
    { label: 'Direction taps', value: 341, delta: -3, comparison: 'vs last week' },
    { label: 'Replies due', value: 3, hint: 'Oldest is 4 days old' },
  ];
  return (
    <View style={styles.grid}>
      {tiles.map((tile) => (
        <MetricTile key={tile.label} {...tile} working={working} style={styles.cell} />
      ))}
    </View>
  );
}

// Variants: what the line under the value says.
export const Up: Story = {};
export const Flat: Story = { args: { label: 'Saves', value: 96, delta: 0 } };
export const Down: Story = { args: { label: 'Direction taps', value: 341, delta: -3 } };
export const Hint: Story = { args: { label: 'Replies due', value: 3, delta: undefined, comparison: undefined, hint: 'Oldest is 4 days old' } };
export const ValueOnly: Story = { name: 'Value only', args: { label: 'Checked in', value: 212, delta: undefined, comparison: undefined } };

/** C8: a comma at four digits, and tabular numerals, so the digits of stacked tiles line up. */
export const Formatting: Story = {
  render: () => (
    <Sheet>
      {[999, 1000, 1111, 88888, '$12,480.00'].map((value) => (
        <Specimen key={value} label={typeof value === 'number' ? `value={${value}}` : `value="${value}"`}>
          <MetricTile label="Orders" value={value} />
        </Specimen>
      ))}
      <Specimen label="Half width">
        <View style={styles.grid}>
          <MetricTile label="Orders" value="$12,480.00" style={styles.cell} />
          <MetricTile label="Saves" value={96} style={styles.cell} />
        </View>
      </Specimen>
    </Sheet>
  ),
};

// C9 states. A tile is not pressed or focused, so it has no others.
export const Rest: Story = { render: () => <Grid /> };
export const Working: Story = { render: () => <Grid working /> };

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexGrow: 1, flexBasis: '45%' },
});
