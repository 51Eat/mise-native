import type { StorybookConfig } from '@storybook/react-native';

const main: StorybookConfig = {
  // Stories sit beside their component in the package, as on web.
  stories: ['../../src/**/*.stories.?(ts|tsx)'],
  // Mise IDs in order, then the parts without one.
  storySorts: [{ order: ['C6', 'C7', 'C12', 'C13', 'Unnumbered'] }],
};

export default main;
