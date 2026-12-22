import { act, create } from 'react-test-renderer';
import { StyleSheet, View } from 'react-native';
import { Segmented } from '../Segmented';

const OPTIONS = [
  { id: 'grid', label: 'Grid' },
  { id: 'list', label: 'List' },
  { id: 'map', label: 'Map', count: 1204 },
];

const render = (props: Partial<React.ComponentProps<typeof Segmented>> = {}) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Segmented options={OPTIONS} value="list" onChange={() => {}} {...props} />);
  });
  return r;
};
const segments = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button');
/** The drawn segment inside a segment's 44px target. */
const chip = (r: ReturnType<typeof create>, i: number) => StyleSheet.flatten(segments(r)[i].findAllByType(View)[0].props.style);
const press = (r: ReturnType<typeof create>, i: number) => act(() => segments(r)[i].props.onClick({ stopPropagation() {} }));

describe('Segmented (C6): one choice among a few views', () => {
  test('announces and draws exactly the chosen segment as selected', () => {
    const r = render();
    expect(segments(r).map((s) => s.props.accessibilityState.selected)).toEqual([false, true, false]);
    expect([0, 1, 2].map((i) => chip(r, i).backgroundColor)).toEqual([undefined, '#ffffff', undefined]);
  });

  test('the segment sits concentric in its track (R3.6): the track takes surface, the segment that less the 4px inset', () => {
    const r = render();
    const track = StyleSheet.flatten(r.root.findAll((n) => n.type === View && n.props.pointerEvents === 'none')[0].props.style);
    expect(track.borderRadius).toBe(10);
    expect([0, 1, 2].map((i) => chip(r, i).borderRadius)).toEqual([6, 6, 6]);
  });

  test('pressing another segment reports its id; pressing the chosen one does nothing', () => {
    const onChange = jest.fn();
    const r = render({ onChange });
    press(r, 1);
    expect(onChange).not.toHaveBeenCalled();
    press(r, 2);
    expect(onChange.mock.calls).toEqual([['map']]);
  });

  test('disabled ignores presses and is announced, keeping the choice', () => {
    const onChange = jest.fn();
    const r = render({ onChange, disabled: true });
    press(r, 0);
    expect(onChange).not.toHaveBeenCalled();
    expect(segments(r)[1].props.accessibilityState).toMatchObject({ disabled: true, selected: true });
  });

  test('every segment is a 44px touch target', () => {
    for (const s of segments(render())) expect(StyleSheet.flatten(s.props.style)).toMatchObject({ minWidth: 44, minHeight: 44 });
  });

  test('a count is shown with commas (R7.6) and read with the label; 0 shows, none draws no pill', () => {
    const r = render({ options: [OPTIONS[0], { id: 'list', label: 'List', count: 0 }, OPTIONS[2]] });
    const texts = (i: number) => segments(r)[i].findAll((n) => (n.type as unknown) === 'Text').map((t) => t.props.children);
    expect([texts(0), texts(1), texts(2)]).toEqual([['Grid'], ['List', '0'], ['Map', '1,204']]);
    expect(segments(r).map((s) => s.props.accessibilityLabel)).toEqual(['Grid', 'List, 0', 'Map, 1,204']);
  });

  test('keyboard focus rings the focused segment only, until it blurs', () => {
    const r = render();
    act(() => segments(r)[2].props.onFocus({}));
    expect([0, 1, 2].map((i) => chip(r, i).outlineWidth)).toEqual([undefined, undefined, 3]);
    act(() => segments(r)[2].props.onBlur({}));
    expect(chip(r, 2).outlineWidth).toBeUndefined();
  });
});
