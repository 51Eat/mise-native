import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { Note, Sheet, Specimen } from '../../workbench/kit';
import { Stepper, type StepperProps } from './Stepper';

const meta = {
  title: 'C6/Stepper',
  component: Stepper,
  args: { value: 2, onChange: action('onChange'), min: 0, max: 10, step: 1, disabled: false, working: false },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Holds the value, so the buttons work. Changing the value in Controls starts it again. */
function Live(props: StepperProps) {
  const [value, setValue] = useState(props.value);
  return (
    <Stepper
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

const live: Story['render'] = (args) => <Live key={args.value} {...args} />;

// Variants.
export const Default: Story = { render: live };
export const Fractional: Story = {
  name: 'Fractional step',
  args: { value: 1.5, min: 0.5, step: 0.5, format: (n) => `${n} lb` },
  render: live,
};

// C9 states.
export const Rest: Story = { render: live };
export const Pressed: Story = { parameters: { forceState: 'pressed' } };
export const Focus: Story = { parameters: { forceState: 'focus' } };
export const Disabled: Story = { args: { disabled: true } };
/** Looks like Rest on purpose: the number stays and presses are ignored. */
export const Working: Story = {
  args: { working: true },
  render: (args) => (
    <Sheet>
      <Specimen label="Saving">
        <Stepper {...args} />
      </Specimen>
      <Note>Looks as it does at rest. Presses do nothing until the change is saved.</Note>
    </Sheet>
  ),
};

// The limits.
export const AtMinimum: Story = { name: 'At minimum', args: { value: 0 }, render: live };
export const AtMaximum: Story = { name: 'At maximum', args: { value: 10 }, render: live };
