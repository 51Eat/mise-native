import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { action } from 'storybook/actions';
import { palette } from '../tokens.generated';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';

const meta = {
  title: 'C6/Empty state',
  component: EmptyState,
  args: {
    icon: 'creditcard',
    title: 'No cards saved',
    subtitle: 'Save a card to check out in one tap.',
    action: { label: 'Add card', onPress: action('onPress') },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants.
export const PrimaryAction: Story = { name: 'Primary action' };
/** Where the screen already has a primary action. */
export const OutlineAction: Story = {
  name: 'Outline action',
  args: { icon: 'heart', title: 'No favourites yet', subtitle: 'Tap the heart on a stand to keep it here.', action: { label: 'Explore', onPress: action('onPress'), variant: 'outline' } },
};
export const NoAction: Story = {
  name: 'No action',
  args: { icon: 'bubble.left.and.bubble.right', title: 'No comments', subtitle: 'Comments on your bulletins show here.', action: undefined },
};
/** `art` replaces the symbol when a symbol won't do. */
export const Art: Story = {
  args: {
    icon: undefined,
    art: (
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: palette.fleece, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="basket.fill" style={{ width: 40, height: 40 }} tintColor={palette.milk} />
      </View>
    ),
    title: 'Your basket is empty',
    subtitle: 'Add something from a stand to start an order.',
    action: { label: 'Browse stands', onPress: action('onPress') },
  },
};
export const TitleOnly: Story = { name: 'Title only', args: { subtitle: undefined, action: undefined } };

// C9 states of the action.
export const Rest: Story = {};
export const Pressed: Story = { parameters: { forceState: 'pressed' } };
export const Focus: Story = { parameters: { forceState: 'focus' } };
