import type { Meta, StoryObj } from '@storybook/react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { StatusPill } from './StatusPill';
import type { Tone } from './Tone';

const TONES: { tone: Tone; name: string; label: string }[] = [
  { tone: 'error', name: 'Error', label: 'Needs price' },
  { tone: 'attention', name: 'Attention', label: 'Closing in 30 min' },
  { tone: 'confirmation', name: 'Confirmation', label: 'Open' },
  { tone: 'explanation', name: 'Explanation', label: 'New' },
  { tone: 'inert', name: 'Inert', label: 'Closed' },
];

const meta = {
  title: 'C6/Status pill',
  component: StatusPill,
  args: { label: 'Open', tone: 'confirmation' },
  argTypes: { tone: { control: 'select', options: TONES.map((t) => t.tone) } },
} satisfies Meta<typeof StatusPill>;

export default meta;
type Story = StoryObj<typeof meta>;

const tone = (t: Tone): Story => {
  const { name, label } = TONES.find((x) => x.tone === t)!;
  return { name, args: { tone: t, label } };
};

// Variants: one per tone. A pill has no state beyond Rest.
export const ErrorTone = tone('error');
export const Attention = tone('attention');
export const Confirmation = tone('confirmation');
export const Explanation = tone('explanation');
export const Inert = tone('inert');

export const Rest: Story = {
  render: () => (
    <Sheet>
      {TONES.map(({ tone: t, name, label }) => (
        <Specimen key={t} label={name}>
          <StatusPill tone={t} label={label} />
        </Specimen>
      ))}
    </Sheet>
  ),
};
