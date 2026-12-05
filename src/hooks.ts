import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * True while the soft keyboard is up on Android. iOS never needs it: its tab
 * bar stays under the keyboard. Android resizes the window for the keyboard,
 * which lifts the Material tab bar to sit on top of it and eats a sixth of the
 * screen, so a screen hides its tab bar while this is true. Always false on iOS.
 */
export function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}
