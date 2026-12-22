import { act, create } from 'react-test-renderer';
import { StyleSheet, Text, View } from 'react-native';
import { ink, palette } from '../../tokens.generated';
import { Icon } from '../Icon';
import { MetricTile, type MetricTileProps } from '../MetricTile';
import { SkeletonBox } from '../SkeletonBox';

const render = (props: MetricTileProps) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<MetricTile {...props} />);
  });
  return r;
};
type Rendered = ReturnType<typeof render>;

/** Each line of text on the tile as it reads, top to bottom. */
const lines = (r: Rendered) => {
  const read = (node: unknown): string => (typeof node === 'string' ? node : ((node as { children: unknown[] }).children.map(read).join('')));
  return r.root
    .findAll((n) => (n.type as unknown) === 'Text' && (n.parent?.parent?.type as unknown) !== 'Text')
    .map(read);
};
const styleOf = (r: Rendered, text: string) => {
  const node = r.root.findAllByType(Text).find((t) => t.props.children === text)!;
  return StyleSheet.flatten(node.props.style) || {};
};
const spoken = (r: Rendered) => r.root.findAllByType(View)[0].props.accessibilityLabel;

describe('MetricTile', () => {
  test.each([
    [999, '999'],
    [1000, '1,000'],
    [1284, '1,284'],
    [1234567, '1,234,567'],
    ['$6.50', '$6.50'],
    ['—', '—'],
  ])('value %j reads %j', (value, expected) => {
    expect(lines(render({ label: 'Orders', value }))).toEqual(['Orders', expected]);
  });

  test.each([
    [18, 'arrow.up', '18%', 'up 18%', palette.pine],
    [0, 'arrow.right', '0%', 'no change, 0%', undefined],
    [-3, 'arrow.down', '3%', 'down 3%', undefined],
    [0.04, 'arrow.right', '0%', 'no change, 0%', undefined],
    [-0.04, 'arrow.right', '0%', 'no change, 0%', undefined],
    [-2.46, 'arrow.down', '2.5%', 'down 2.5%', undefined],
    [1200, 'arrow.up', '1,200%', 'up 1,200%', palette.pine],
  ])('delta %d draws %s and %j with its period; only a rise is coloured', (delta, arrow, percent, said, colour) => {
    const r = render({ label: 'Saves', value: 96, delta, comparison: 'vs last week' });
    expect(lines(r)).toEqual(['Saves', '96', `${percent} vs last week`]);
    expect(spoken(r)).toBe(`Saves, 96, ${said} vs last week`);
    // A rise is pine. Flat and down are the line's grey, ink-3, and never a red.
    expect(r.root.findByType(Icon).props).toMatchObject({ name: arrow, tintColor: colour ?? ink.ink3 });
    expect(styleOf(r, percent).color).toBe(colour);
  });

  // Gunterz Black on iOS: digits rise .778em above the baseline and the descender takes .45em.
  test('the value line is tall enough that iOS does not trim the digits', () => {
    const { fontSize: size, lineHeight, height } = styleOf(render({ label: 'Orders', value: 208 }), '208');
    expect(lineHeight).toBeGreaterThanOrEqual(size! * (0.778 + 0.45));
    expect(height).toBe(lineHeight);
  });

  test.each([NaN, Infinity, -Infinity])('a delta of %d is no delta, so the hint takes the line', (delta) => {
    const r = render({ label: 'Saves', value: 96, delta, comparison: 'vs last week', hint: 'First week' });
    expect(lines(r)).toEqual(['Saves', '96', 'First week']);
    expect(spoken(r)).toBe('Saves, 96, First week');
  });

  test('numerals are tabular in the value and in the line under it', () => {
    const r = render({ label: 'Saves', value: 96, delta: 8, comparison: 'vs last week' });
    const numeric = r.root.findAllByType(Text).filter((t) => StyleSheet.flatten(t.props.style)?.fontVariant?.includes('tabular-nums'));
    expect(numeric).toHaveLength(2);
  });

  test('without a delta the hint takes the line, and no period is left dangling', () => {
    const r = render({ label: 'Orders', value: 4, delta: undefined, comparison: 'vs last week', hint: 'Last 24 hours' });
    expect(lines(r)).toEqual(['Orders', '4', 'Last 24 hours']);
    expect(spoken(r)).toBe('Orders, 4, Last 24 hours');
    expect(lines(render({ label: 'Orders', value: 4, delta: undefined, comparison: 'vs last week' }))).toEqual(['Orders', '4']);
  });

  test('working keeps the label, hides the numbers and says it is loading', () => {
    const r = render({ label: 'Orders', value: 1284, delta: 12, comparison: 'vs last week', working: true });
    expect(lines(r)).toEqual(['Orders']);
    expect(spoken(r)).toBe('Orders, loading');
    expect(r.root.findAllByType(View)[0].props.accessibilityState).toEqual({ busy: true });
    // The skeleton bars pulse until unmounted, which would keep Jest running.
    act(() => r.unmount());
  });

  test.each<[string, MetricTileProps, number]>([
    ['a delta', { label: 'Saves', value: 96, delta: 12, comparison: 'vs last week' }, 2],
    ['a hint', { label: 'Saves', value: 96, hint: 'Last 24 hours' }, 2],
    ['only a comparison', { label: 'Saves', value: 96, comparison: 'vs last week' }, 2],
    ['only a value', { label: 'Saves', value: 96 }, 1],
  ])('working with %s reserves its rows', (_, props, bars) => {
    const r = render({ ...props, working: true });
    expect(r.root.findAllByType(SkeletonBox)).toHaveLength(bars);
    act(() => r.unmount());
  });
});
