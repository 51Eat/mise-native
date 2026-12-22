import type { Meta, StoryObj } from '@storybook/react-native';
import { action } from 'storybook/actions';
import { Offline } from './Offline';

const meta = {
  title: 'C12/Offline',
  component: Offline,
  args: { message: "You're offline. Saved spots still work; the map is a few hours stale.", onRetry: action('onRetry') },
} satisfies Meta<typeof Offline>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants. Mise names none for C12, so they are named for what they offer.
export const MessageOnly: Story = { name: 'Message only', args: { onRetry: undefined } };
export const Retry: Story = {};

// C9 states of RETRY.
export const Rest: Story = {};
export const Pressed: Story = { parameters: { forceState: 'pressed' } };
export const Focus: Story = { parameters: { forceState: 'focus' } };
export const Working: Story = { args: { retrying: true } };
