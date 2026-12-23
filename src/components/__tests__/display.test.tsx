import { act, create } from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Avatar, initialsOf } from '../Avatar';
import { EmptyState } from '../EmptyState';
import { SectionHeader } from '../SectionHeader';
import { SkeletonBox } from '../SkeletonBox';
import { SheetModal, sheetOptions } from '../Sheet';
import { Platform } from 'react-native';
import { useKeyboardVisible } from '../../hooks';
import { withAlpha } from '../../mobile';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType(Text).map((t) => t.props.children);

describe('Avatar', () => {
  test.each([
    ['Troy Farm Stand', 'TF'],
    ['cohoes', 'C'],
    ['  Saratoga   Springs Market ', 'SS'],
    ['', ''],
    [null, ''],
  ])('initials of %j are %j', (name, expected) => expect(initialsOf(name)).toBe(expected));

  test('no picture: initials on a 20% tint of the chosen palette colour', () => {
    const r = render(<Avatar name="Troy Farm" tint="cider" size={50} />);
    expect(texts(r)).toEqual(['TF']);
    const box = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.width === 50)[0];
    expect(StyleSheet.flatten(box.props.style)).toMatchObject({ backgroundColor: 'rgba(201, 115, 52, 0.2)', borderRadius: 25 });
    expect(box.props.accessibilityLabel).toBe('Troy Farm');
  });

  test('a business logo is a square at the surface radius', () => {
    const r = render(<Avatar name="Troy Farm" shape="square" size={50} />);
    const box = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.width === 50)[0];
    expect(StyleSheet.flatten(box.props.style).borderRadius).toBe(10);
  });

  test('a picture wins over initials, and no name and no picture draws a symbol', () => {
    expect(texts(render(<Avatar uri="https://x/y.png" name="Troy Farm" />))).toEqual([]);
    expect(texts(render(<Avatar />))).toEqual([]);
  });
});

describe('withAlpha', () => {
  test('turns #rrggbb into rgba, and refuses anything else', () => {
    expect(withAlpha('#b84328', 0.08)).toBe('rgba(184, 67, 40, 0.08)');
    expect(() => withAlpha('rgba(0,0,0,1)', 0.5)).toThrow();
  });
});

describe('EmptyState', () => {
  test('names what is missing in caps, says why, and offers one action', () => {
    const onPress = jest.fn();
    const r = render(<EmptyState icon="creditcard" title="No cards saved" subtitle="Add a card for faster checkout." action={{ label: 'Add card', onPress }} />);
    expect(texts(r)).toEqual(expect.arrayContaining(['No cards saved', 'Add a card for faster checkout.']));
    expect(StyleSheet.flatten(r.root.findAllByType(Text)[0].props.style)).toMatchObject({ textTransform: 'uppercase', fontSize: 15 });
    const button = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === 'Add card')[0];
    act(() => button.props.onClick({ stopPropagation() {} }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('R24.11: the action is the shared primary Button, so it takes the 15px label; an outline action keeps 11px', () => {
    const labelSize = (variant?: 'outline') => {
      const r = render(<EmptyState title="No cards" action={{ label: 'Add card', onPress: () => {}, variant }} />);
      return StyleSheet.flatten(r.root.findAllByType(Text).at(-1)!.props.style).fontSize;
    };
    expect(labelSize()).toBe(15);
    expect(labelSize('outline')).toBe(11);
  });

  test('without an action or sentence it draws only the title', () => {
    expect(texts(render(<EmptyState title="Nothing here" />))).toEqual(['Nothing here']);
  });
});

describe('SectionHeader', () => {
  test('is a header, and the action is a compact text Button', () => {
    const onPress = jest.fn();
    const r = render(<SectionHeader title="Hours" action={{ label: 'Edit', onPress }} />);
    expect(r.root.findAll((n) => n.props.accessibilityRole === 'header').length).toBeGreaterThan(0);
    const button = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === 'Edit')[0];
    expect(button.props.hitSlop).toEqual({ top: 6, bottom: 6, left: 0, right: 0 });
    act(() => button.props.onClick({ stopPropagation() {} }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('SkeletonBox', () => {
  test('draws a fleece bar of the given size at the surface radius, hidden from screen readers', () => {
    const r = render(<SkeletonBox width="60%" height={22} />);
    const bar = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.height === 22)[0];
    expect(StyleSheet.flatten(bar.props.style)).toMatchObject({ width: '60%', backgroundColor: '#d2bfa2', borderRadius: 10 });
    expect(bar.props.importantForAccessibility).toBe('no');
    act(() => r.unmount());
  });
});

describe('sheetOptions', () => {
  const on = (os: 'ios' | 'android') => {
    const spy = jest.replaceProperty(Platform, 'OS', os);
    const out = sheetOptions([0.5, 1]);
    spy.restore();
    return out;
  };
  test('iOS is a formSheet with a grabber and the given detents', () => {
    expect(on('ios')).toEqual({ presentation: 'formSheet', sheetGrabberVisible: true, sheetAllowedDetents: [0.5, 1] });
  });
  test('Android is a modal that keeps the header, with a centred title', () => {
    expect(on('android')).toEqual({ presentation: 'modal', headerTitleAlign: 'center' });
  });
});

describe('SheetModal', () => {
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 60, left: 0, right: 0, bottom: 16 } };
  test('on Android the content is padded by the system bars on a page-coloured sheet', () => {
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    const r = render(
      <SafeAreaProvider initialMetrics={metrics}>
        <SheetModal visible>
          <Text>Body</Text>
        </SheetModal>
      </SafeAreaProvider>,
    );
    spy.restore();
    const pad = r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.paddingTop === 60)[0];
    expect(StyleSheet.flatten(pad.props.style)).toMatchObject({ paddingBottom: 16, backgroundColor: '#f9f6f1' });
  });
});

describe('useKeyboardVisible', () => {
  const Probe = ({ out }: { out: boolean[] }) => {
    out.push(useKeyboardVisible());
    return null;
  };
  test('is false on iOS whatever the keyboard does', () => {
    const out: boolean[] = [];
    render(<Probe out={out} />);
    expect(out.at(-1)).toBe(false);
  });
  test('on Android it follows keyboardDidShow and keyboardDidHide', () => {
    const { Keyboard } = require('react-native');
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    const handlers: Record<string, () => void> = {};
    const add = jest.spyOn(Keyboard, 'addListener').mockImplementation(((event: string, cb: () => void) => {
      handlers[event] = cb;
      return { remove() {} };
    }) as never);
    const out: boolean[] = [];
    render(<Probe out={out} />);
    act(() => handlers.keyboardDidShow());
    expect(out.at(-1)).toBe(true);
    act(() => handlers.keyboardDidHide());
    expect(out.at(-1)).toBe(false);
    add.mockRestore();
    spy.restore();
  });
});
