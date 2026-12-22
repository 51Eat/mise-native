import type { Preview } from '@storybook/react-native';
import { StyleSheet, Text, View } from 'react-native';
import { ForcedStateContext, type ForcedState } from '../../src/lib/forcedState';
import { fontSize, ink, surfaces } from '../../src/tokens.generated';
import { hasGunterz } from '../fonts';

const preview: Preview = {
  decorators: [
    // `parameters: { forceState: 'pressed' | 'focus' }` draws that C9 state on
    // every control in the story, which a screenshot can't otherwise hold.
    (Story, { parameters }) => (
      <ForcedStateContext.Provider value={(parameters.forceState as ForcedState | undefined) ?? null}>
        <View style={[styles.page, parameters.padded === false && styles.flush]}>
          {hasGunterz ? null : (
            <Text style={styles.fonts}>Gunterz is missing, so display text uses the system face. Run npm run fonts.</Text>
          )}
          <Story />
        </View>
      </ForcedStateContext.Provider>
    ),
  ],
};

const styles = StyleSheet.create({
  page: { flex: 1, padding: 16, backgroundColor: surfaces.page },
  flush: { padding: 0 },
  fonts: { marginBottom: 12, fontSize: fontSize.meta, color: ink.ink2 },
});

export default preview;
