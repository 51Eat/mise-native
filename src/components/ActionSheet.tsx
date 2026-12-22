// One call that opens a list of actions: ActionSheetIOS on iOS, a bottom list
// on Android, where ActionSheetIOS does not exist and calling it crashes the
// screen. Mount <ActionSheetHost /> once at the root for Android. Without a
// host the call falls back to Alert.alert (three buttons at most there).
//
//   showActionSheet({
//     title: 'Bulletin',
//     actions: [
//       { label: 'Edit bulletin', onPress: goEdit },
//       { label: 'Delete bulletin', destructive: true, onPress: confirmDelete },
//     ],
//   });
//
// Cancel is always added, last. Leave an action out to hide it (no `if`/`else`
// over two near-identical option lists).
import { Alert, ActionSheetIOS, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { control, fonts, scrim } from '../mobile';
import { useForcedState } from '../lib/forcedState';
import { createStore } from '../lib/store';
import { fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';
import { useState } from 'react';

export interface ActionSheetAction {
  label: string;
  onPress: () => void;
  /** Drawn in tomato (R1: destructive confirm). */
  destructive?: boolean;
}

export interface ActionSheetOptions {
  title?: string;
  message?: string;
  actions: ActionSheetAction[];
  /** Default 'Cancel'. */
  cancelLabel?: string;
}

const sheetStore = createStore<ActionSheetOptions | null>(null);

export function showActionSheet(options: ActionSheetOptions) {
  const { title, message, actions, cancelLabel = 'Cancel' } = options;
  if (actions.length === 0) return;
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        message,
        options: [...actions.map((a) => a.label), cancelLabel],
        cancelButtonIndex: actions.length,
        destructiveButtonIndex: actions.flatMap((a, i) => (a.destructive ? [i] : [])),
        // Mise is light-only.
        userInterfaceStyle: 'light',
      },
      (index) => actions[index]?.onPress(),
    );
    return;
  }
  if (sheetStore.hosts > 0) {
    sheetStore.set(options);
    return;
  }
  Alert.alert(title ?? '', message, [
    ...actions.map((a) => ({ text: a.label, style: a.destructive ? ('destructive' as const) : ('default' as const), onPress: a.onPress })),
    { text: cancelLabel, style: 'cancel' as const },
  ]);
}

export function dismissActionSheet() {
  sheetStore.set(null);
}

function Row({ label, onPress, destructive, bold }: { label: string; onPress: () => void; destructive?: boolean; bold?: boolean }) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.row, (pressed || forced === 'pressed') && styles.rowPressed, focused && styles.rowFocus]}
    >
      <Text style={[styles.rowLabel, bold && styles.rowLabelBold, destructive && styles.rowLabelDestructive]}>{label}</Text>
    </Pressable>
  );
}

/** Draws the sheet on Android. Mounted once at the root; draws nothing on iOS. */
export function ActionSheetHost() {
  const options = sheetStore.use();
  const { bottom } = useSafeAreaInsets();
  if (Platform.OS === 'ios') return null;
  const visible = options !== null;
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={dismissActionSheet} statusBarTranslucent>
      <Pressable accessibilityLabel={options?.cancelLabel ?? 'Cancel'} style={styles.scrim} onPress={dismissActionSheet} />
      {options ? (
        <View style={[styles.panel, { paddingBottom: bottom + 8 }]}>
          {options.title || options.message ? (
            <View style={styles.head}>
              {options.title ? <Text style={styles.title}>{options.title}</Text> : null}
              {options.message ? <Text style={styles.message}>{options.message}</Text> : null}
            </View>
          ) : null}
          {options.actions.map((a) => (
            <Row
              key={a.label}
              label={a.label}
              destructive={a.destructive}
              onPress={() => {
                dismissActionSheet();
                a.onPress();
              }}
            />
          ))}
          <View style={styles.divider} />
          <Row label={options.cancelLabel ?? 'Cancel'} bold onPress={dismissActionSheet} />
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  // The Modal is a full-screen window; the scrim fills it and the panel sits on the bottom edge over it.
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: scrim },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: surfaces.paper,
    borderTopLeftRadius: radius.dialog,
    borderTopRightRadius: radius.dialog,
    paddingTop: 8,
  },
  head: { paddingHorizontal: 16, paddingVertical: 8, gap: 2 },
  title: { fontFamily: fonts.display.bold, fontSize: fontSize.label, letterSpacing: fontSize.label * 0.12, textTransform: 'uppercase', color: ink.ink2 },
  message: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, color: ink.ink2 },
  row: { minHeight: height.row, justifyContent: 'center', paddingHorizontal: 16 },
  rowPressed: { backgroundColor: surfaces.tint },
  rowFocus: { outlineWidth: control.focusRingWidth, outlineColor: control.focusRingColor, outlineStyle: 'solid', outlineOffset: -control.focusRingWidth },
  rowLabel: { fontFamily: fonts.body.regular, fontSize: fontSize.body, color: ink.ink1 },
  rowLabelBold: { fontFamily: fonts.body.semiBold },
  rowLabelDestructive: { color: palette.tomato },
  divider: { height: 1, marginVertical: 4, backgroundColor: surfaces.border },
});
