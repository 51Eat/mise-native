import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Sheet, Specimen } from '../../workbench/kit';
import { Checkbox, type CheckboxProps } from './Checkbox';

const meta = {
  title: 'C6/Checkbox',
  component: Checkbox,
  args: { label: 'Set as default address', checked: false, onChange: () => {}, disabled: false, error: null },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A box that ticks when pressed, starting from `checked`. */
function Live({ checked: initial = false, ...props }: Partial<CheckboxProps>) {
  const [checked, setChecked] = useState(initial);
  return <Checkbox label="Set as default address" {...props} checked={checked} onChange={setChecked} />;
}

const ERROR = 'Tick the box to agree to these terms.';

// The focus ring is drawn outside the box, and the Sheet's scroll view would cut its left side off.
const ringRoom = { marginLeft: 4 };

/** Unchecked, checked and in error, for a state every look can take. */
function Looks() {
  return (
    <Sheet>
      <Specimen label="Unchecked">
        <Live style={ringRoom} />
      </Specimen>
      <Specimen label="Checked">
        <Live checked style={ringRoom} />
      </Specimen>
      <Specimen label="Error">
        <Live label="I agree to the subscription terms" error={ERROR} style={ringRoom} />
      </Specimen>
    </Sheet>
  );
}

// Variants.
export const Default: Story = { render: (args) => <Live label={args.label} error={args.error} disabled={args.disabled} /> };
/** A consent sentence: the label wraps, the box stays on its first line and the whole of it is the target. */
export const Consent: Story = {
  render: () => (
    <Live label="I agree to be charged $24.00 every two weeks until I cancel, and I can cancel any time before the Sunday cutoff." />
  ),
};

// C9 states.
export const Rest: Story = { render: () => <Looks /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <Looks /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Looks /> };
/** Ticked. */
export const Selected: Story = { render: () => <Live checked /> };
export const Disabled: Story = {
  render: () => (
    <Sheet>
      <Live label="Unchecked, disabled" disabled />
      <Live label="Checked, disabled" checked disabled />
    </Sheet>
  ),
};
export const Invalid: Story = {
  name: 'Error',
  render: () => (
    <Sheet>
      <Live label="I agree to the subscription terms" error={ERROR} />
      <Live label="I agree to the subscription terms" checked error="The terms changed. Read them and tick the box again." />
    </Sheet>
  ),
};
