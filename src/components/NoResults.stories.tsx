import type { Meta, StoryObj } from '@storybook/react-native';
import { action } from 'storybook/actions';
import { NoResults } from './NoResults';

const widen = { label: 'Widen to 25 mi', workingLabel: 'Widening', onPress: action('widen') };
const showClosed = { label: 'Show closed too', workingLabel: 'Loading', onPress: action('showClosed') };

const meta = {
  title: 'C12/No results',
  component: NoResults,
  args: {
    title: 'Nothing open in Valatie right now',
    message: 'Three farmstands nearby open at nine tomorrow. Widen to 25 miles and there are eleven.',
    action: widen,
    secondaryAction: showClosed,
  },
} satisfies Meta<typeof NoResults>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants. Mise names none for C12, so they are named for what found nothing.
export const Filter: Story = {};
export const Search: Story = {
  args: {
    title: 'Nothing matches “rhubarb jam” yet',
    message: 'Try a farm, a food or a town.',
    action: { label: 'Clear search', onPress: action('clear') },
    secondaryAction: undefined,
  },
};
/** Where the screen already has a primary action. */
export const OutlineAction: Story = { name: 'Outline action', args: { action: { ...widen, variant: 'outline' } } };

// C9 states of the actions.
export const Rest: Story = {};
export const Pressed: Story = { parameters: { forceState: 'pressed' } };
export const Focus: Story = { parameters: { forceState: 'focus' } };
export const Working: Story = { args: { action: { ...widen, working: true }, secondaryAction: { ...showClosed, working: true } } };
