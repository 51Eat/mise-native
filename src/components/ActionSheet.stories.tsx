// C7 Menu: showActionSheet. iOS draws the system action sheet; Android draws
// ActionSheetHost, the package's own bottom list, which the Pressed and Focus
// stories force. On iOS those two show the system sheet unchanged.
import type { Meta, StoryObj } from '@storybook/react-native';
import { useEffect } from 'react';
import { ActionSheetIOS, Platform, View } from 'react-native';
import { Note, Sheet } from '../../workbench/kit';
import { ActionSheetHost, dismissActionSheet, showActionSheet, type ActionSheetOptions } from './ActionSheet';

const noop = () => {};

const ACTIONS: ActionSheetOptions = {
  actions: [
    { label: 'Edit bulletin', onPress: noop },
    { label: 'Pin to top', onPress: noop },
    { label: 'Share', onPress: noop },
  ],
};

const meta = {
  title: 'C7/Menu',
  component: ActionSheetHost,
} satisfies Meta<typeof ActionSheetHost>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens the menu on load, and closes it when the story changes. */
function Menu({ options }: { options: ActionSheetOptions }) {
  useEffect(() => {
    // After the story has drawn and the previous story's sheet has gone: iOS
    // presents nothing while another action sheet is still closing.
    const timer = setTimeout(() => showActionSheet(options), 700);
    return () => {
      clearTimeout(timer);
      if (Platform.OS === 'ios') ActionSheetIOS.dismissActionSheet?.();
      else dismissActionSheet();
    };
  }, [options]);
  return (
    <View>
      <Sheet>
        <Note>The menu opens with the story; select the story again to reopen it. Cancel is always added, last.</Note>
      </Sheet>
      {/* Inside the story, so the forced state reaches its rows. */}
      <ActionSheetHost />
    </View>
  );
}

// Variants.
export const Actions: Story = { render: () => <Menu options={ACTIONS} /> };
export const Destructive: Story = {
  render: () => (
    <Menu
      options={{
        actions: [
          { label: 'Edit bulletin', onPress: noop },
          { label: 'Delete bulletin', destructive: true, onPress: noop },
        ],
      }}
    />
  ),
};
export const TitleAndMessage: Story = {
  name: 'Title and message',
  render: () => (
    <Menu
      options={{
        title: 'Bulletin',
        message: 'Posted 2 hours ago. 14 people have seen it.',
        actions: [
          { label: 'Edit bulletin', onPress: noop },
          { label: 'Delete bulletin', destructive: true, onPress: noop },
        ],
      }}
    />
  ),
};

// C9 states of the rows (Android).
export const Rest: Story = { render: () => <Menu options={ACTIONS} /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <Menu options={ACTIONS} /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Menu options={ACTIONS} /> };
