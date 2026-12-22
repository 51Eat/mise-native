import type { Meta, StoryObj } from '@storybook/react-native';
import { action } from 'storybook/actions';
import { Sheet, Specimen } from '../../workbench/kit';
import { Notice, type NoticeProps } from './Notice';

const TONES: { tone: NonNullable<NoticeProps['tone']>; name: string; title: string; message: string; action: string }[] = [
  { tone: 'error', name: 'Error', title: 'Hours not saved', message: "We couldn't save your hours. Nothing was lost; try again in a moment.", action: 'Try again' },
  { tone: 'attention', name: 'Attention', title: 'Draft', message: 'Your page is a draft. Publish it so shoppers can find you.', action: 'Publish' },
  { tone: 'confirmation', name: 'Confirmation', title: 'Payouts on', message: 'Money from orders reaches your bank in two days.', action: 'View payouts' },
  { tone: 'explanation', name: 'Explanation', title: 'Time zones', message: 'Shoppers see your hours in their own time zone.', action: 'Learn more' },
];

const meta = {
  title: 'C6/Notice',
  component: Notice,
  args: { tone: 'error', message: TONES[0].message },
  argTypes: { tone: { control: 'select', options: TONES.map((t) => t.tone) } },
} satisfies Meta<typeof Notice>;

export default meta;
type Story = StoryObj<typeof meta>;

const tone = (t: NonNullable<NoticeProps['tone']>): Story => {
  const { name, message } = TONES.find((x) => x.tone === t)!;
  return { name, args: { tone: t, message } };
};

// Variants: one per tone, then the optional parts.
export const ErrorTone = tone('error');
export const Attention = tone('attention');
export const Confirmation = tone('confirmation');
export const Explanation = tone('explanation');
export const WithTitle: Story = { name: 'With title', args: { title: 'Hours not saved' } };
export const WithAction: Story = { name: 'With action', args: { title: 'Hours not saved', action: { label: 'Try again', onPress: action('onPress') } } };

/** Every tone, each with a title and an action. */
function AllTones() {
  return (
    <Sheet>
      {TONES.map(({ tone: t, name, title, message, action }) => (
        <Specimen key={t} label={name}>
          <Notice tone={t} title={title} message={message} action={{ label: action, onPress: () => {} }} />
        </Specimen>
      ))}
    </Sheet>
  );
}

// C9 states of the action.
export const Rest: Story = { render: () => <AllTones /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <AllTones /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <AllTones /> };
