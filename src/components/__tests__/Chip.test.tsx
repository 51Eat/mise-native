import { act, create, type ReactTestInstance } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { ForcedStateContext } from '../../lib/forcedState';
import { Chip, type ChipProps } from '../Chip';

const TOMATO = '#b84328';
const PAPER = '#ffffff';
const MILK = '#f9f6f1';
const STONE = '#49423d';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const chip = (props: Partial<ChipProps> = {}) => render(<Chip label="Bakery" onPress={() => {}} testID="c" {...props} />);
const host = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'c')[0];
const style = (r: ReturnType<typeof create>) => StyleSheet.flatten(host(r).props.style);
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType('Text' as never).map((t: ReactTestInstance) => t.props.children);
const labelColor = (r: ReturnType<typeof create>) => StyleSheet.flatten(r.root.findAllByType('Text' as never)[0].props.style).color;
const pressable = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.testID === 'c').at(-1)!;

describe('Chip selection', () => {
  test('rest is a stone label on paper; selected is a milk label on tomato (owner exception to R1)', () => {
    const off = chip();
    expect([style(off).backgroundColor, labelColor(off)]).toEqual([PAPER, STONE]);

    const on = chip({ selected: true });
    expect([style(on).backgroundColor, style(on).borderColor, labelColor(on)]).toEqual([TOMATO, TOMATO, MILK]);
  });

  test('a press calls onPress and leaves the selection to the caller', () => {
    const onPress = jest.fn();
    const r = chip({ onPress });
    act(() => pressable(r).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(style(r).backgroundColor).toBe(PAPER);
  });

  test.each([
    ['toggle', 'checkbox'],
    ['choice', 'radio'],
  ] as const)('%s is a %s that reports whether it is checked', (variant, role) => {
    const r = chip({ variant, selected: true });
    expect(host(r).props.accessibilityRole).toBe(role);
    expect(host(r).props.accessibilityState).toMatchObject({ checked: true });
    expect(host(chip({ variant })).props.accessibilityState).toMatchObject({ checked: false });
  });

  test('menu is a button that says it opens a list and how many are picked', () => {
    const r = chip({ label: 'Cuisines', variant: 'menu', selected: true, count: 2 });
    expect(host(r).props).toMatchObject({
      accessibilityRole: 'button',
      accessibilityLabel: 'Cuisines, 2 selected',
      accessibilityHint: 'Opens the list',
    });
  });

  test('remove is a button named for what it takes off, and is selected without being told', () => {
    const r = chip({ variant: 'remove' });
    expect(host(r).props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Remove Bakery filter' });
    expect(style(r).backgroundColor).toBe(TOMATO);
  });
});

describe('Chip content', () => {
  test('a count follows the label and is spoken with it; 0 draws nothing', () => {
    const r = chip({ count: 12 });
    expect(texts(r)).toEqual(['Bakery', 12]);
    expect(host(r).props.accessibilityLabel).toBe('Bakery, 12');

    const none = chip({ count: 0 });
    expect(texts(none)).toEqual(['Bakery']);
    expect(host(none).props.accessibilityLabel).toBe('Bakery');
  });

  test("an app's own icon is drawn in the label's colour", () => {
    const icon = jest.fn(() => null);
    chip({ icon, selected: true });
    expect(icon).toHaveBeenLastCalledWith({ color: MILK, size: 14 });
    chip({ icon });
    expect(icon).toHaveBeenLastCalledWith({ color: STONE, size: 14 });
  });
});

describe('Chip C9 states and geometry', () => {
  test('a 32px pill whose hitSlop makes a 44px target, at least 44 wide', () => {
    const r = chip();
    expect(style(r)).toMatchObject({ minHeight: 32, minWidth: 44, borderRadius: 999 });
    expect(host(r).props.hitSlop).toEqual({ top: 6, bottom: 6, left: 0, right: 0 });
  });

  const forced = (state: 'pressed' | 'focus', props: Partial<ChipProps> = {}) =>
    render(
      <ForcedStateContext.Provider value={state}>
        <Chip label="Bakery" onPress={() => {}} testID="c" {...props} />
      </ForcedStateContext.Provider>,
    );

  test('pressed tints an unselected chip and darkens a selected one', () => {
    expect(style(forced('pressed')).backgroundColor).toBe('#f3ede3');
    expect(style(forced('pressed', { selected: true })).backgroundColor).toBe('#a63a20');
  });

  test('focus adds the 3px pine ring and keeps the fill', () => {
    expect(style(forced('focus', { selected: true }))).toMatchObject({
      outlineWidth: 3,
      outlineColor: 'rgba(74, 104, 67, 0.45)',
      backgroundColor: TOMATO,
    });
    expect(style(chip()).outlineWidth).toBeUndefined();
  });

  test('disabled cannot be pressed, and a disabled selection still reads as selected', () => {
    const off = chip({ disabled: true });
    expect(host(off).props.accessibilityState).toMatchObject({ disabled: true });
    expect(pressable(off).props.disabled).toBe(true);
    expect(labelColor(off)).toBe('rgba(73, 66, 61, 0.48)');

    const on = chip({ disabled: true, selected: true });
    expect([style(on).backgroundColor, labelColor(on)]).toEqual(['#d99d8d', MILK]);
  });
});
