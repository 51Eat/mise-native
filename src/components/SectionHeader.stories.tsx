import type { Meta, StoryObj } from '@storybook/react-native';
import { action } from 'storybook/actions';
import { Sheet, Specimen } from '../../workbench/kit';
import { SectionHeader } from './SectionHeader';

const meta = {
  title: 'Unnumbered/Section header',
  component: SectionHeader,
  args: { title: 'This week', action: { label: 'See all', onPress: action('onPress') } },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants.
export const WithAction: Story = { name: 'With action' };
export const TitleOnly: Story = { name: 'Title only', args: { action: undefined } };
/** A long title wraps and leaves the action its room. */
export const LongTitle: Story = { name: 'Long title', args: { title: 'Stands open near you this weekend, by distance' } };

/** Both variants, for the state stories. */
function Both() {
  return (
    <Sheet>
      <Specimen label="With action">
        <SectionHeader title="This week" action={{ label: 'See all', onPress: () => {} }} />
      </Specimen>
      <Specimen label="Title only">
        <SectionHeader title="Your stands" />
      </Specimen>
    </Sheet>
  );
}

// C9 states of the action.
export const Rest: Story = { render: () => <Both /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <Both /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Both /> };
