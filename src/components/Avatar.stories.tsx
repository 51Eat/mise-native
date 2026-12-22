// An avatar has no C9 states, so the stories are its variants.
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { palette } from '../tokens.generated';
import { Avatar } from './Avatar';

const PHOTO = 'https://picsum.photos/id/1080/200/200';

const meta = {
  title: 'Unnumbered/Avatar',
  component: Avatar,
  args: { name: 'Troy Farm Stand', size: 46, shape: 'circle', tint: 'fleece' },
  argTypes: {
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    tint: { control: 'select', options: Object.keys(palette) },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Picture: Story = { args: { uri: PHOTO } };
export const Initials: Story = {};
/** Without a picture or a name. */
export const NoName: Story = { name: 'Symbol', args: { name: null } };
/** A business logo: radius.surface corners. */
export const Square: Story = { args: { shape: 'square', uri: PHOTO } };
/** The initials sit on a 20% tint of the category's colour. */
export const Tints: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {(Object.keys(palette) as (keyof typeof palette)[]).map((tint) => (
        <Specimen key={tint} label={tint}>
          <Avatar name="Troy Farm" tint={tint} />
        </Specimen>
      ))}
    </View>
  ),
};
export const Sizes: Story = {
  render: () => (
    <Sheet>
      {[30, 46, 64, 96].map((size) => (
        <Specimen key={size} label={`${size}px`}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Avatar name="Troy Farm" size={size} tint="cider" />
            <Avatar uri={PHOTO} size={size} />
            <Avatar size={size} />
          </View>
        </Specimen>
      ))}
    </Sheet>
  ),
};
