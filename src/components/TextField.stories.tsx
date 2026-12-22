// C6 Field covers both parts: TextInput, the bare input, and TextField, the
// input with its caps label and a help or error line.
import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { height, surfaces } from '../tokens.generated';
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
        <TextInput placeholder="Search 51Eat" editable={editable} invalid={invalid} style={styles.box} />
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

// On main the bare input draws no box of its own: each app gives it one, as here.
const styles = StyleSheet.create({
  box: { minHeight: height.control, paddingHorizontal: 12, borderWidth: 1, borderColor: surfaces.borderStrong, backgroundColor: surfaces.paper },
});

// Variants.
export const TextInputStory: Story = {
  name: 'Text input',
  render: () => <TextInput placeholder="Search 51Eat" style={styles.box} />,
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
