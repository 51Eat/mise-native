import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { Tag } from './Tag';

const meta = {
  title: 'C6/Tag',
  component: Tag,
  args: { label: 'Certified organic', tone: 'attribute' },
  argTypes: { tone: { control: 'select', options: ['attribute', 'category'] } },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants: web's two tones. A tag isn't interactive, so it has no state beyond Rest.
export const Attribute: Story = {};
export const Category: Story = { args: { tone: 'category', label: 'Bakery' } };

export const Rest: Story = {
  render: () => (
    <Sheet>
      <Specimen label="Attribute">
        <View style={styles.row}>
          <Tag label="Certified organic" />
          <Tag label="Bread" />
          <Tag label="Wholesale" />
        </View>
      </Specimen>
      <Specimen label="Category">
        <Tag label="Bakery" tone="category" />
      </Specimen>
      <Specimen label="Long label">
        <View style={styles.row}>
          <Tag label="Grass-fed and pasture-raised on our own family farm in the Hudson Valley" />
        </View>
      </Specimen>
    </Sheet>
  ),
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
