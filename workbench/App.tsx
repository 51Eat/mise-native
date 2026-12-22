import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// @ts-expect-error React Native ships no types for this module.
import getDevServer from 'react-native/Libraries/Core/Devtools/getDevServer';
import StorybookUI, { view } from './.rnstorybook';
import { fontFiles } from './fonts';

const SET_CURRENT_STORY = 'setCurrentStory';

/** Opens the story `npm run story -- <id>` picked (scripts/remote-middleware.js). */
function useRemoteSelection() {
  useEffect(() => {
    const base = `${getDevServer().url.replace(/\/$/, '')}/__workbench`;
    const stories = Object.values(view._storyIndex.entries)
      .filter((entry) => entry.type === 'story')
      .map(({ id, title, name }) => ({ id, title, name }));
    fetch(`${base}/stories`, { method: 'POST', body: JSON.stringify(stories) }).catch(() => {});

    let seen: number | null = null;
    const timer = setInterval(async () => {
      try {
        const { id, storyId } = await (await fetch(`${base}/select`)).json();
        // The first answer is what was picked before this app started; open only later picks.
        if (seen !== null && id !== seen && storyId) view._channel.emit(SET_CURRENT_STORY, { storyId });
        seen = id;
      } catch {
        // Metro is restarting or unreachable; try again on the next tick.
      }
    }, 700);
    return () => clearInterval(timer);
  }, []);
}

export default function App() {
  const [loaded, error] = useFonts(fontFiles);
  useRemoteSelection();
  if (!loaded && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <StorybookUI />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
