import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { Note, Sheet, Specimen } from '../../workbench/kit';
import { Segmented, type SegmentedOption, type SegmentedProps } from './Segmented';

const VIEWS: SegmentedOption[] = [
  { id: 'grid', label: 'Grid' },
  { id: 'list', label: 'List' },
  { id: 'map', label: 'Map' },
];

/** Explore's four sets. */
const SETS: SegmentedOption[] = [
  { id: 'all', label: 'All' },
  { id: 'events', label: 'Events', count: 12 },
  { id: 'popups', label: 'Pop-ups', count: 3 },
  { id: 'places', label: 'Places', count: 128 },
];

/** Holds the choice, so a tap in the workbench moves it. */
function Live({ value: initial, onChange, ...props }: SegmentedProps) {
  const [value, setValue] = useState(initial);
  return (
    <Segmented
      {...props}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange(id);
      }}
    />
  );
}

const meta = {
  title: 'C6/Segmented',
  component: Segmented,
  args: { options: VIEWS, value: 'grid', onChange: action('onChange'), disabled: false, fullWidth: false },
  render: (args) => <Live {...args} />,
} satisfies Meta<typeof Segmented>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both variants, hugging and full width, with the props a state story passes. */
function AllVariants({ note, ...props }: Partial<SegmentedProps> & { note?: string }) {
  return (
    <Sheet>
      {note ? <Note>{note}</Note> : null}
      <Specimen label="Default">
        <Live options={VIEWS} value="grid" onChange={() => {}} {...props} />
      </Specimen>
      <Specimen label="With counts">
        <Live options={SETS} value="all" onChange={() => {}} {...props} />
      </Specimen>
      <Specimen label="Full width">
        <Live options={VIEWS} value="grid" onChange={() => {}} fullWidth {...props} />
      </Specimen>
    </Sheet>
  );
}

// Variants, at rest. Controls change each one.
export const Default: Story = {};
export const WithCounts: Story = { name: 'With counts', args: { options: SETS, value: 'all' } };
export const FullWidth: Story = { name: 'Full width', args: { options: SETS, value: 'all', fullWidth: true } };

// C9 states, each on every variant. There is no Working: as for a tab, the view changes at once.
export const Rest: Story = { render: () => <AllVariants /> };
export const Pressed: Story = {
  parameters: { forceState: 'pressed' },
  render: () => <AllVariants note="Every segment is held down. The chosen one does not change." />,
};
export const Focus: Story = {
  parameters: { forceState: 'focus' },
  render: () => <AllVariants note="Every segment is forced to show the ring; a keyboard focuses one at a time." />,
};
export const Selected: Story = {
  render: () => (
    <Sheet>
      {VIEWS.map((view) => (
        <Specimen key={view.id} label={view.label}>
          <Segmented options={VIEWS} value={view.id} onChange={() => {}} />
        </Specimen>
      ))}
      <Specimen label="With counts, Places">
        <Segmented options={SETS} value="places" onChange={() => {}} fullWidth />
      </Specimen>
    </Sheet>
  ),
};
export const Disabled: Story = { render: () => <AllVariants disabled /> };
