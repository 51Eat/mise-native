// The two ways the apps present a sheet.
//   SheetModal    a React Native Modal, for a sheet a screen opens itself.
//   sheetOptions  expo-router screen options, for a sheet that is its own route.
import type { ReactNode } from 'react';
import { Modal, Platform, StatusBar, View, type ModalProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { surfaces } from '../tokens.generated';

export interface SheetModalProps extends Omit<ModalProps, 'presentationStyle' | 'animationType' | 'children'> {
  children: ReactNode;
  /** Behind the status bar and gesture bar on Android. Default Mise's page colour. */
  backgroundColor?: string;
}

/**
 * A page sheet. iOS draws it as a card with its own top edge. Android has no
 * such presentation: the Modal fills the screen and, with the app edge to
 * edge, its first row sits under the status bar, so Cancel overlaps the clock
 * and taps on it are lost. There the sheet is padded by the system bars.
 */
export function SheetModal({ children, backgroundColor = surfaces.page, ...props }: SheetModalProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal animationType="slide" presentationStyle="pageSheet" {...props}>
      {Platform.OS === 'android' ? (
        <View
          style={{
            flex: 1,
            backgroundColor,
            paddingTop: Math.max(insets.top, StatusBar.currentHeight ?? 0),
            paddingBottom: insets.bottom,
          }}
        >
          {children}
        </View>
      ) : (
        children
      )}
    </Modal>
  );
}

/**
 * Screen options for a routed sheet.
 *
 * iOS presents a `formSheet` with its native header and grabber. On Android a
 * `formSheet` is a bottom sheet that never draws the stack header: no title,
 * no Cancel/Done, and the only way out is the system back gesture. There it
 * presents as a `modal`, which keeps the header (and its `title`, `headerLeft`
 * and `headerRight`) and gives bottom-anchored content such as a comment
 * composer a screen of its own to sit at the bottom of.
 *
 * `detents` are the fractions of the screen height the sheet may rest at on iOS.
 */
export function sheetOptions(detents: number[]) {
  // Centred so a Cancel on the left and a title never run into each other.
  if (Platform.OS === 'android') return { presentation: 'modal' as const, headerTitleAlign: 'center' as const };
  return {
    presentation: 'formSheet' as const,
    sheetGrabberVisible: true,
    sheetAllowedDetents: detents,
  };
}
