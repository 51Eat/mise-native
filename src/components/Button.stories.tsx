import type { Meta, StoryObj } from '@storybook/react-native';
import { action } from 'storybook/actions';
import { Sheet, Specimen } from '../../workbench/kit';
import { Button, type ButtonProps, type ButtonVariant } from './Button';

const VARIANTS: { variant: ButtonVariant; name: string; label: string; workingLabel: string }[] = [
  { variant: 'primary', name: 'Primary', label: 'Publish', workingLabel: 'Publishing' },
  { variant: 'secondary', name: 'Secondary', label: 'Save draft', workingLabel: 'Saving' },
  { variant: 'outline', name: 'Outline', label: 'Preview', workingLabel: 'Loading' },
  { variant: 'text', name: 'Text', label: 'Skip', workingLabel: 'Skipping' },
  { variant: 'textDanger', name: 'Text danger', label: 'Delete', workingLabel: 'Deleting' },
  { variant: 'textInverse', name: 'Text inverse', label: 'Undo', workingLabel: 'Undoing' },
];

const meta = {
  title: 'C6/Button',
  component: Button,
  args: { label: 'Publish', onPress: action('onPress'), variant: 'primary', size: 'default', disabled: false, working: false },
  argTypes: {
    variant: { control: 'select', options: VARIANTS.map((v) => v.variant) },
    size: { control: 'inline-radio', options: ['default', 'compact'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every variant, side by side, with the props a state story passes. */
function AllVariants(props: Partial<ButtonProps>) {
  return (
    <Sheet>
      {VARIANTS.map(({ variant, name, label, workingLabel }) => (
        <Specimen key={variant} label={name} inverse={variant === 'textInverse'}>
          <Button label={label} workingLabel={workingLabel} variant={variant} onPress={() => {}} {...props} />
        </Specimen>
      ))}
    </Sheet>
  );
}

const variant = (v: ButtonVariant): Story => {
  const { name, label } = VARIANTS.find((x) => x.variant === v)!;
  return { name, args: { variant: v, label } };
};

// Variants, at rest. Controls change each one.
export const Primary = variant('primary');
export const Secondary = variant('secondary');
export const Outline = variant('outline');
export const Text = variant('text');
export const TextDanger = variant('textDanger');
export const TextInverse: Story = {
  ...variant('textInverse'),
  render: (args) => (
    <Specimen label="On stone, as in a toast" inverse>
      <Button {...args} />
    </Specimen>
  ),
};
export const Compact: Story = { name: 'Compact', render: () => <AllVariants size="compact" /> };
export const FullWidth: Story = { name: 'Full width', args: { fullWidth: true } };

// C9 states, each on every variant.
export const Rest: Story = { render: () => <AllVariants /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <AllVariants /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <AllVariants /> };
export const Disabled: Story = { render: () => <AllVariants disabled /> };
/** The label becomes the working label (PUBLISH → PUBLISHING) and the colours stay. */
export const Working: Story = { render: () => <AllVariants working /> };
