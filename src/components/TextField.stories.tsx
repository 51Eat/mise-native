// C6 Field covers both parts: TextInput, the input box every app input uses, and
// TextField, the same box with its caps label and a help or error line.
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { Button } from './Button';
import { TextField } from './TextField';
import { TextInput } from './TextInput';

const meta = {
  title: 'C6/Field',
  component: TextField,
  args: { label: 'Business name', placeholder: 'Troy Farm Stand', editable: true },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The bare input and the field, in the state a state story passes. */
function Both({ editable = true, invalid = false }: { editable?: boolean; invalid?: boolean }) {
  return (
    <Sheet>
      <Specimen label="Text input">
        <TextInput placeholder="Troy Farm Stand" editable={editable} invalid={invalid} />
      </Specimen>
      <Specimen label="Search">
        <TextInput variant="search" value="tacos" onClear={() => {}} editable={editable} invalid={invalid} />
      </Specimen>
      <Specimen label="Text field">
        <TextField
          label="Business name"
          placeholder="Troy Farm Stand"
          help="As it appears on your sign."
          editable={editable}
          error={invalid ? 'Enter the name on your sign' : null}
        />
      </Specimen>
      <Specimen label="Text field, filled">
        <TextField
          label="Price"
          prefix="$"
          defaultValue={invalid ? '4,5' : '4.50'}
          keyboardType="decimal-pad"
          editable={editable}
          error={invalid ? 'Enter a price like 4.50' : null}
        />
      </Specimen>
    </Sheet>
  );
}

// Variants.
export const TextInputStory: Story = {
  name: 'Text input',
  render: () => <TextInput placeholder="Troy Farm Stand" />,
};
/** A magnifier, a spinner while results load, and a clear button once there is text. */
export const Search: Story = {
  render: () => (
    <Sheet>
      <Specimen label="Empty">
        <TextInput variant="search" placeholder="Search 51Eat" onClear={() => {}} />
      </Specimen>
      <Specimen label="Typed">
        <TextInput variant="search" value="tacos" onClear={() => {}} />
      </Specimen>
      <Specimen label="Searching">
        <TextInput variant="search" defaultValue="tacos" searching />
      </Specimen>
    </Sheet>
  ),
};
/** Typed exactly: capitals, no autocorrect or autofill. */
export const Code: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <TextInput variant="code" placeholder="Enter a code" defaultValue="SPRING10" style={{ flex: 1 }} />
      <Button label="Apply" size="compact" fullWidth={false} onPress={() => {}} />
    </View>
  ),
};
/** A narrow, right-aligned number box, so a column of rows lines up. */
export const Quantity: Story = {
  render: () => (
    <Sheet>
      <Specimen label="Quantity">
        <TextInput variant="quantity" defaultValue="12" />
      </Specimen>
      <Specimen label="Quantity, decimal">
        <TextInput variant="quantity" defaultValue="1.5" />
      </Specimen>
    </Sheet>
  ),
};
/** Grows from one line to 120, with the send button inside the box. */
export const Composer: Story = {
  render: () => (
    <Sheet>
      <Specimen label="One line">
        <TextInput variant="composer" placeholder="Add a comment…" trailing={<Button label="Send" size="compact" fullWidth={false} onPress={() => {}} />} />
      </Specimen>
      <Specimen label="Several lines">
        <TextInput
          variant="composer"
          defaultValue={'Do you still have the sourdough?\nI can be there by four.\nThanks!'}
          trailing={<Button label="Send" size="compact" fullWidth={false} onPress={() => {}} />}
        />
      </Specimen>
    </Sheet>
  ),
};
export const TextFieldStory: Story = { name: 'Text field' };
export const Help: Story = { args: { help: 'As it appears on your sign.' } };
export const Prefix: Story = { args: { label: 'Website', prefix: 'https://', placeholder: 'troyfarmstand.com', autoCapitalize: 'none' } };
export const Multiline: Story = {
  args: { label: 'About', multiline: true, placeholder: 'What you grow, when you open, how to find you.' },
};
/** The error names the fix, not the failure (R14.2). The border turns tomato. */
export const ErrorStory: Story = { name: 'Error', args: { label: 'Price', prefix: '$', defaultValue: '4,5', error: 'Enter a price like 4.50' } };

// C9 states, on the input and the field.
export const Rest: Story = { render: () => <Both /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Both /> };
/** Error wins over focus: the border stays tomato and the ring is tomato too. */
export const ErrorFocus: Story = {
  name: 'Error, focus',
  parameters: { forceState: 'focus' },
  render: () => <Both invalid />,
};
export const Disabled: Story = { render: () => <Both editable={false} /> };
