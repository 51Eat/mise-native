// C6 Toast (web: "Inline notice & toast"). The story mounts its own
// <Toast /> and shows one that stays up until the story changes.
import type { Meta, StoryObj } from '@storybook/react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Button } from './Button';
import { dismissToast, showToast, Toast, type ToastOptions } from './Toast';

const HOUR = 60 * 60 * 1000;

const meta = {
  title: 'C6/Toast',
  component: Toast,
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

function Shown({ message, options }: { message: string; options?: ToastOptions }) {
  useEffect(() => {
    const show = () => showToast(message, { aboveTabBar: false, duration: HOUR, ...options });
    show();
    return dismissToast;
  }, [message, options]);
  return (
    <View style={{ flex: 1 }}>
      <Button label="Show again" variant="outline" onPress={() => showToast(message, { aboveTabBar: false, duration: HOUR, ...options })} />
      <Toast />
    </View>
  );
}

const UNDO: ToastOptions = { action: { label: 'Undo', onPress: () => {} } };

// Variants.
export const Plain: Story = { render: () => <Shown message="Special posted. Live on your page." /> };
export const WithAction: Story = { name: 'With action', render: () => <Shown message="Bulletin deleted." options={UNDO} /> };
export const LongMessage: Story = {
  name: 'Long message',
  render: () => <Shown message="Hours saved. Your page shows Open from 8:00 AM to 6:00 PM, Tuesday to Sunday." />,
};

// C9 states of the action.
export const Rest: Story = { render: () => <Shown message="Bulletin deleted." options={UNDO} /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <Shown message="Bulletin deleted." options={UNDO} /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Shown message="Bulletin deleted." options={UNDO} /> };
