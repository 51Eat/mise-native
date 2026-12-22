// C13 photo upload: "one cover, the rest a roll". The app keeps the picker and
// the request, so every story passes what the tile shows.
import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { action } from 'storybook/actions';
import { Sheet, Specimen } from '../../workbench/kit';
import { Upload, type UploadProps, type UploadVariant } from './Upload';

const PHOTO = 'https://picsum.photos/id/1080/340/224';
const HINT = 'JPG or PNG, up to 8 MB';

const meta = {
  title: 'C13/Upload',
  component: Upload,
  args: { variant: 'roll', onPick: action('onPick'), onRetry: action('onRetry'), onRemove: action('onRemove'), disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['cover', 'roll'] },
    status: { control: 'select', options: ['empty', 'uploading', 'uploaded', 'error'] },
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
} satisfies Meta<typeof Upload>;

export default meta;
type Story = StoryObj<typeof meta>;

const tile = (props: Partial<UploadProps>) => (
  <Upload onPick={action('onPick')} onRetry={action('onRetry')} onRemove={action('onRemove')} {...props} />
);

/** Each thing the tile can show, as a cover and as a roll tile. */
function Tiles({ states }: { states: { label: string; props: Partial<UploadProps> }[] }) {
  return (
    <Sheet>
      {states.map(({ label, props }) => (
        <Specimen key={label} label={label}>
          <View style={styles.row}>
            {(['cover', 'roll'] as UploadVariant[]).map((variant) => (
              <View key={variant}>{tile({ variant, ...props })}</View>
            ))}
          </View>
        </Specimen>
      ))}
    </Sheet>
  );
}

const EMPTY = { label: 'Empty', props: {} };
const HINTED = { label: 'Empty, with a hint', props: { hint: HINT } };
const UPLOADED = { label: 'Uploaded', props: { uri: PHOTO } };
const ERROR = { label: 'Error', props: { uri: PHOTO, status: 'error' as const } };
const NO_RETRY = { label: 'Error, no retry', props: { uri: PHOTO, status: 'error' as const, onRetry: undefined } };
const UPLOADING = { label: 'Uploading, 62%', props: { uri: PHOTO, status: 'uploading' as const, progress: 0.62 } };
const NO_PROGRESS = { label: 'Uploading, no progress reported', props: { uri: PHOTO, status: 'uploading' as const } };

// Variants. Controls change each one.
export const Cover: Story = { args: { variant: 'cover', uri: PHOTO } };
export const Roll: Story = { args: { uri: PHOTO } };
/** The row a screen builds: the cover, the roll, one on its way and the next slot. */
export const Row: Story = {
  name: 'Cover and roll',
  render: () => (
    <View style={styles.row}>
      {tile({ variant: 'cover', uri: PHOTO })}
      {tile({ uri: PHOTO, accessibilityLabel: 'Photo 2' })}
      {tile({ ...UPLOADING.props, accessibilityLabel: 'Photo 3' })}
      {tile({})}
    </View>
  ),
};

// States.
export const Rest: Story = { render: () => <Tiles states={[EMPTY, HINTED, UPLOADED]} /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <Tiles states={[EMPTY, UPLOADED, ERROR]} /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <Tiles states={[EMPTY, UPLOADED, ERROR]} /> };
export const Disabled: Story = {
  render: () => <Tiles states={[EMPTY, UPLOADED, ERROR].map(({ label, props }) => ({ label, props: { ...props, disabled: true } }))} />,
};
export const Working: Story = { render: () => <Tiles states={[UPLOADING, NO_PROGRESS]} /> };
export const Failed: Story = { name: 'Error', render: () => <Tiles states={[ERROR, NO_RETRY]} /> };

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
