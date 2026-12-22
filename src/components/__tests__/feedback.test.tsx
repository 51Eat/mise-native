import { act, create } from 'react-test-renderer';
import { ActionSheetIOS, Alert, Platform, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActionSheetHost, dismissActionSheet, showActionSheet } from '../ActionSheet';
import { Notice } from '../Notice';
import { StatusPill } from '../StatusPill';
import { View } from 'react-native';
import { Toast, dismissToast, showToast, useToastAnchor } from '../Toast';
import { Icon } from '../Icon';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<SafeAreaProvider initialMetrics={metrics}>{el}</SafeAreaProvider>);
  });
  return r;
};
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType(Text).map((t) => t.props.children);
const withPlatform = (os: 'ios' | 'android', run: () => void) => {
  const spy = jest.replaceProperty(Platform, 'OS', os);
  try {
    run();
  } finally {
    spy.restore();
  }
};

describe('Notice', () => {
  const edge = (r: ReturnType<typeof create>) => StyleSheet.flatten(r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole)[0].props.style);

  test.each([
    ['error', '#b84328', 'rgba(184, 67, 40, 0.08)'],
    ['attention', '#c97334', 'rgba(201, 115, 52, 0.08)'],
    ['confirmation', '#4a6843', 'rgba(74, 104, 67, 0.08)'],
    ['explanation', '#7c5e3c', 'rgba(124, 94, 60, 0.08)'],
  ] as const)('%s has a solid 3px %s edge on an 8%% tint', (tone, edgeColor, tint) => {
    const r = render(<Notice tone={tone} message="m" />);
    const s = edge(r);
    expect(s).toMatchObject({ backgroundColor: tint, borderTopRightRadius: 10, borderBottomRightRadius: 10 });
    expect(s.borderTopLeftRadius).toBeUndefined();
    // No border: iOS smears a left-only border on a view with rounded corners.
    expect(s.borderLeftWidth).toBeUndefined();
    const bar = StyleSheet.flatten(r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'notice-edge')[0].props.style);
    expect(bar).toEqual({ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: edgeColor });
  });

  test('defaults to error, which is announced as an alert; the rest are not', () => {
    const err = render(<Notice message="m" />).root.findAll((n) => n.props.accessibilityRole === 'alert');
    expect(err.length).toBeGreaterThan(0);
    expect(render(<Notice tone="confirmation" message="m" />).root.findAll((n) => n.props.accessibilityRole === 'alert')).toHaveLength(0);
  });

  test('the text stays ink-1, so a cider notice is still readable', () => {
    const r = render(<Notice tone="attention" message="Hours missing" />);
    expect(StyleSheet.flatten(r.root.findAllByType(Text)[0].props.style).color).toBe('#49423d');
  });

  test('shows title, message and one action', () => {
    const r = render(<Notice title="Not saved" message="Nothing was lost." action={{ label: 'Try again', onPress: () => {} }} />);
    expect(texts(r)).toEqual(expect.arrayContaining(['Not saved', 'Nothing was lost.']));
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Try again').length).toBeGreaterThan(0);
  });
});

describe('StatusPill', () => {
  test('draws the word and a dot in the tone colour; the word is ink-1, never the tone', () => {
    const r = render(<StatusPill label="Draft" tone="attention" />);
    expect(texts(r)).toEqual(['Draft']);
    const dot = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.width === 8)[0];
    expect(StyleSheet.flatten(dot.props.style)).toMatchObject({ backgroundColor: '#c97334', height: 8, borderRadius: 999 });
    expect(StyleSheet.flatten(r.root.findByType(Text).props.style).color).toBe('#49423d');
  });

  test('is read as its word', () => {
    const r = render(<StatusPill label="Open" tone="confirmation" />);
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Open').length).toBeGreaterThan(0);
  });
});

describe('Toast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => dismissToast());
  });
  afterEach(() => jest.useRealTimers());

  const shown = (r: ReturnType<typeof create>) => texts(r).includes('Saved');

  test('shows nothing until asked, then the message on the stone surface', () => {
    const r = render(<Toast />);
    expect(texts(r)).toEqual([]);
    act(() => showToast('Saved'));
    expect(texts(r)).toEqual(['Saved']);
    const surface = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.backgroundColor === '#49423d');
    expect(surface.length).toBeGreaterThan(0);
  });

  test('the check shows only with success, and the next toast does not keep it', () => {
    const r = render(<Toast />);
    const checks = () => r.root.findAllByType(Icon).map((i) => i.props.name);
    act(() => showToast('Saved'));
    expect(checks()).toEqual([]);
    act(() => showToast('Saved', { success: true }));
    expect(checks()).toEqual(['checkmark']);
    act(() => showToast('Could not save'));
    expect(checks()).toEqual([]);
  });

  test('a plain toast stays 2.6s, does not take touches, and is then removed', () => {
    const r = render(<Toast />);
    act(() => showToast('Saved'));
    const wrap = r.root.findAll((n) => n.props.pointerEvents !== undefined)[0];
    expect(wrap.props.pointerEvents).toBe('none');
    act(() => jest.advanceTimersByTime(2500));
    expect(shown(r)).toBe(true);
    act(() => jest.advanceTimersByTime(1000));
    expect(shown(r)).toBe(false);
  });

  test('a toast with an action stays 8s (R14.1) and can be pressed', () => {
    const r = render(<Toast />);
    act(() => showToast('Saved', { action: { label: 'Undo', onPress: () => {} } }));
    expect(r.root.findAll((n) => n.props.pointerEvents !== undefined)[0].props.pointerEvents).toBe('box-none');
    act(() => jest.advanceTimersByTime(7900));
    expect(shown(r)).toBe(true);
    act(() => jest.advanceTimersByTime(1000));
    expect(shown(r)).toBe(false);
  });

  test('pressing the action runs it once and dismisses the toast', () => {
    const undo = jest.fn();
    const r = render(<Toast />);
    act(() => showToast('Saved', { action: { label: 'Undo', onPress: undo } }));
    const button = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === 'Undo')[0];
    act(() => button.props.onClick({ stopPropagation() {} }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(shown(r)).toBe(false);
  });

  test('R24.11: the toast action is a text button, so its label stays 11px', () => {
    const r = render(<Toast />);
    act(() => showToast('Saved', { action: { label: 'Undo', onPress: () => {} } }));
    expect(StyleSheet.flatten(r.root.findAllByType(Text).at(-1)!.props.style)).toMatchObject({ fontSize: 11 });
  });

  test('a second toast replaces the first and restarts the timer', () => {
    const r = render(<Toast />);
    act(() => showToast('Saved'));
    act(() => jest.advanceTimersByTime(2000));
    act(() => showToast('Saved'));
    act(() => jest.advanceTimersByTime(2000));
    expect(shown(r)).toBe(true);
    act(() => jest.advanceTimersByTime(1500));
    expect(shown(r)).toBe(false);
  });

  test('sits above the tab bar by default and near the bottom edge when told there is none', () => {
    const bottomOf = (r: ReturnType<typeof create>) => StyleSheet.flatten(r.root.findAll((n) => n.props.pointerEvents !== undefined)[0].props.style).bottom;
    const r = render(<Toast />);
    act(() => showToast('Saved'));
    expect(bottomOf(r)).toBe(34 + 49 + 16); // jest-expo runs as iOS
    act(() => showToast('Saved', { aboveTabBar: false }));
    expect(bottomOf(r)).toBe(34 + 16);
  });

  test('bottomOffset lifts the toast clear of a pinned bar, on top of the tab bar and safe area', () => {
    const bottomOf = (r: ReturnType<typeof create>) => StyleSheet.flatten(r.root.findAll((n) => n.props.pointerEvents !== undefined)[0].props.style).bottom;
    const r = render(<Toast />);
    act(() => showToast('Saved', { bottomOffset: 76 }));
    expect(bottomOf(r)).toBe(34 + 49 + 16 + 76);
    act(() => showToast('Saved', { bottomOffset: 76, aboveTabBar: false }));
    expect(bottomOf(r)).toBe(34 + 16 + 76);
  });

  test('bottomOffset is per toast: the next toast without it sits at the default again, and a negative one counts as 0', () => {
    const bottomOf = (r: ReturnType<typeof create>) => StyleSheet.flatten(r.root.findAll((n) => n.props.pointerEvents !== undefined)[0].props.style).bottom;
    const r = render(<Toast />);
    act(() => showToast('Saved', { bottomOffset: 76 }));
    act(() => showToast('Saved'));
    expect(bottomOf(r)).toBe(34 + 49 + 16);
    act(() => showToast('Saved', { bottomOffset: -20 }));
    expect(bottomOf(r)).toBe(34 + 49 + 16);
  });
});

describe('Toast anchor', () => {
  const WINDOW_H = 844;
  const TOAST_H = 60;
  let anchorTop = 0;
  let measureAnswers = true;
  let drawnExtra = 0;

  /** A toast and a bar. The mock answers measureInWindow the way a device would: the toast's top comes from the `bottom` it was last drawn with, the bar's from `anchorTop`. */
  const Screen = ({ mounted = true }: { mounted?: boolean }) => {
    const ref = useToastAnchor('bar');
    return (
      <>
        <Toast />
        {mounted ? <View ref={ref} testID="bar" /> : null}
      </>
    );
  };
  const setup = (mounted = true) => {
    let r!: ReturnType<typeof create>;
    // React Native's jest mock of View is a class whose measureInWindow is a shared jest.fn; answer it per instance.
    const measure = (View as unknown as { prototype: { measureInWindow: jest.Mock } }).prototype.measureInWindow;
    measure.mockImplementation(function (this: { props: { testID?: string } }, cb: (x: number, y: number, w: number, h: number) => void) {
      if (!measureAnswers) return;
      // The toast is measured where it was first drawn: the default floor (safe area 34 + tab bar + 16) plus its bottomOffset.
      if (this.props.testID === 'mise-toast') cb(0, WINDOW_H - (34 + (Platform.OS === 'ios' ? 49 : 80) + 16 + drawnExtra) - TOAST_H, 390, TOAST_H);
      if (this.props.testID === 'bar') cb(0, anchorTop, 390, 100);
      // Two screens registering the same key, for the cleanup test: the earlier one sits higher.
      if (this.props.testID === 'bar-a') cb(0, 500, 390, 100);
      if (this.props.testID === 'bar-b') cb(0, 700, 390, 100);
    });
    const toastBottom = () => StyleSheet.flatten(r.root.findAll((n) => n.props.pointerEvents !== undefined)[0].props.style).bottom as number;
    act(() => {
      r = create(
        <SafeAreaProvider initialMetrics={metrics}>
          <Screen mounted={mounted} />
        </SafeAreaProvider>
      );
    });
    return { r, toastBottom };
  };
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => dismissToast());
    anchorTop = 700;
    measureAnswers = true;
    drawnExtra = 0;
  });
  afterEach(() => {
    jest.useRealTimers();
    (View as unknown as { prototype: { measureInWindow: jest.Mock } }).prototype.measureInWindow.mockReset();
  });

  test.each(['ios', 'android'] as const)('%s: the toast bottom edge ends 8dp above the bar top, whatever the tab bar and safe area add by default', (os) => {
    withPlatform(os, () => {
      const { r, toastBottom } = setup();
      act(() => showToast('Saved', { anchor: 'bar' }));
      // window height 844, bar top 700, so the toast bottom is at 692 and its distance from the window's bottom is 152
      expect(toastBottom()).toBe(WINDOW_H - (anchorTop - 8));
      expect(texts(r)).toEqual(['Saved']);
    });
  });

  test('it follows the bar: a taller bar (a higher top) lifts the toast by the same amount', () => {
    const { toastBottom } = setup();
    act(() => showToast('Saved', { anchor: 'bar' }));
    const low = toastBottom();
    anchorTop = 640;
    act(() => showToast('Saved', { anchor: 'bar' }));
    expect(toastBottom() - low).toBe(60);
  });

  test('bottomOffset still adds extra space above the anchored position', () => {
    const { toastBottom } = setup();
    act(() => showToast('Saved', { anchor: 'bar' }));
    const plain = toastBottom();
    drawnExtra = 20;
    act(() => showToast('Saved', { anchor: 'bar', bottomOffset: 20 }));
    expect(toastBottom() - plain).toBe(20);
  });

  test('the position is for that toast only: the next toast without an anchor is at the default again', () => {
    const { toastBottom } = setup();
    act(() => showToast('Saved', { anchor: 'bar' }));
    act(() => showToast('Saved'));
    expect(toastBottom()).toBe(34 + 49 + 16);
  });

  test('an anchor key nothing is registered under falls back to the default position', () => {
    const { r, toastBottom } = setup();
    act(() => showToast('Saved', { anchor: 'nothing-here' }));
    expect(toastBottom()).toBe(34 + 49 + 16);
    expect(texts(r)).toEqual(['Saved']);
  });

  test('a bar that unmounted is no longer an anchor', () => {
    const { r, toastBottom } = setup();
    act(() =>
      r.update(
        <SafeAreaProvider initialMetrics={metrics}>
          <Screen mounted={false} />
        </SafeAreaProvider>,
      ),
    );
    act(() => showToast('Saved', { anchor: 'bar' }));
    expect(toastBottom()).toBe(34 + 49 + 16);
  });

  test('a screen that unmounts only clears the key if the key is still its own: a second screen under the same key stays the anchor', () => {
    const Bar = ({ id }: { id: 'a' | 'b' }) => {
      const ref = useToastAnchor('shared');
      return <View ref={ref} testID={`bar-${id}`} />;
    };
    const tree = (a: boolean, b: boolean) => (
      <SafeAreaProvider initialMetrics={metrics}>
        <Toast />
        {a ? <Bar id="a" /> : null}
        {b ? <Bar id="b" /> : null}
      </SafeAreaProvider>
    );
    const { r, toastBottom } = setup();
    act(() => r.update(tree(true, true)));
    // B registered after A, so B is the anchor: bar top 700.
    act(() => showToast('Saved', { anchor: 'shared' }));
    expect(toastBottom()).toBe(WINDOW_H - (700 - 8));
    // A unmounts: its cleanup must not remove B's registration.
    act(() => r.update(tree(false, true)));
    act(() => showToast('Saved', { anchor: 'shared' }));
    expect(toastBottom()).toBe(WINDOW_H - (700 - 8));
    // B unmounts: nothing holds the key now, so the toast falls back to the default position.
    act(() => r.update(tree(false, false)));
    act(() => showToast('Saved', { anchor: 'shared' }));
    expect(toastBottom()).toBe(34 + 49 + 16);
  });

  test('if the measurement never answers, the toast shows at the default position after 250ms and still goes away', () => {
    measureAnswers = false;
    const { r, toastBottom } = setup();
    act(() => showToast('Saved', { anchor: 'bar' }));
    expect(toastBottom()).toBe(34 + 49 + 16);
    act(() => jest.advanceTimersByTime(250 + 2600 + 400));
    expect(texts(r)).toEqual([]);
  });
});

describe('showActionSheet', () => {
  const calls: string[] = [];
  const actions = [
    { label: 'Edit event', onPress: () => calls.push('edit') },
    { label: 'Delete event', destructive: true, onPress: () => calls.push('delete') },
  ];
  beforeEach(() => {
    calls.length = 0;
    jest.restoreAllMocks();
  });

  test('iOS: native sheet with Cancel last, destructive marked, and the picked action run', () => {
    const native = jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions').mockImplementation(() => {});
    withPlatform('ios', () => showActionSheet({ title: 'Event', actions }));
    const [opts, callback] = native.mock.calls[0];
    expect(opts).toMatchObject({ title: 'Event', options: ['Edit event', 'Delete event', 'Cancel'], cancelButtonIndex: 2, destructiveButtonIndex: [1], userInterfaceStyle: 'light' });
    callback(1);
    callback(2);
    callback(0);
    expect(calls).toEqual(['delete', 'edit']);
  });

  test('iOS: cancel label can be changed, and an empty list opens nothing', () => {
    const native = jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions').mockImplementation(() => {});
    withPlatform('ios', () => {
      showActionSheet({ actions, cancelLabel: 'Never mind' });
      showActionSheet({ actions: [] });
    });
    expect(native).toHaveBeenCalledTimes(1);
    expect(native.mock.calls[0][0].options.at(-1)).toBe('Never mind');
  });

  test('Android never touches ActionSheetIOS, which crashes there', () => {
    const native = jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions').mockImplementation(() => {});
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    withPlatform('android', () => showActionSheet({ actions }));
    expect(native).not.toHaveBeenCalled();
  });

  test('Android without a host falls back to an alert with the same actions and a cancel button', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    withPlatform('android', () => showActionSheet({ title: 'Event', actions }));
    const [title, , buttons] = alert.mock.calls[0];
    expect(title).toBe('Event');
    expect(buttons?.map((b) => [b.text, b.style])).toEqual([['Edit event', 'default'], ['Delete event', 'destructive'], ['Cancel', 'cancel']]);
    buttons?.[1].onPress?.();
    expect(calls).toEqual(['delete']);
  });

  test('Android with a host draws the list; a row runs its action and closes; Cancel closes without running', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    withPlatform('android', () => {
      const r = render(<ActionSheetHost />);
      act(() => showActionSheet({ title: 'Event', actions }));
      expect(alert).not.toHaveBeenCalled();
      expect(texts(r)).toEqual(['Event', 'Edit event', 'Delete event', 'Cancel']);
      const row = (label: string) => r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button' && n.findAllByType(Text).some((t) => t.props.children === label))[0];
      expect(StyleSheet.flatten(r.root.findAllByType(Text).find((t) => t.props.children === 'Delete event')!.props.style).color).toBe('#b84328');
      act(() => row('Delete event').props.onClick({ stopPropagation() {} }));
      expect(calls).toEqual(['delete']);
      expect(texts(r)).toEqual([]);
      act(() => showActionSheet({ actions }));
      act(() => row('Cancel').props.onClick({ stopPropagation() {} }));
      expect(calls).toEqual(['delete']);
      expect(texts(r)).toEqual([]);
      act(() => r.unmount());
    });
    act(() => dismissActionSheet());
  });
});
