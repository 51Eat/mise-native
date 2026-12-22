import { act, create } from 'react-test-renderer';
import { Platform, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { withAlpha } from '../../mobile';
import { ink, palette } from '../../tokens.generated';
import { Offline, type OfflineProps } from '../Offline';

const render = (props: Partial<OfflineProps> = {}) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Offline message="You're offline." {...props} />);
  });
  return r;
};
const host = (r: ReturnType<typeof create>, match: (props: Record<string, unknown>) => boolean) =>
  r.root.findAll((n) => typeof n.type === 'string' && match(n.props));
const buttons = (r: ReturnType<typeof create>) => host(r, (p) => p.accessibilityRole === 'button');
const press = (r: ReturnType<typeof create>) => act(() => buttons(r)[0].props.onClick({ stopPropagation() {} }));

describe('Offline (C12): the device has no connection', () => {
  test('is drawn in quiet ink, not the error tomato, and waits to be read', () => {
    const r = render();
    const box = host(r, (p) => p.accessibilityRole === 'summary')[0];
    expect(box.props.accessibilityLiveRegion).toBe('polite');
    expect(StyleSheet.flatten(box.props.style).backgroundColor).toBe(withAlpha(palette.stone, 0.06));
    const edge = StyleSheet.flatten(host(r, (p) => p.testID === 'offline-edge')[0].props.style);
    expect(edge).toMatchObject({ width: 3, backgroundColor: ink.ink3 });
  });

  test('offers RETRY only when it can retry', () => {
    expect(buttons(render())).toHaveLength(0);
    const onRetry = jest.fn();
    const r = render({ onRetry });
    expect(buttons(r)[0].props.accessibilityLabel).toBe('Retry');
    press(r);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('while retrying it reads RETRYING and ignores presses', () => {
    const onRetry = jest.fn();
    const r = render({ onRetry, retrying: true });
    expect(buttons(r)[0].props.accessibilityLabel).toBe('Retrying');
    expect(buttons(r)[0].props.accessibilityState).toMatchObject({ busy: true });
    press(r);
    expect(onRetry).not.toHaveBeenCalled();
  });

  test('draws its icon on Android too', () => {
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    try {
      expect(render().root.findByType(SymbolView).props.name.android).toBe('wifi_off');
    } finally {
      spy.restore();
    }
  });
});
