import { act, create, type ReactTestInstance } from 'react-test-renderer';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { palette } from '../../tokens.generated';
import { Tabs, type TabItem } from '../Tabs';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const host = (r: ReturnType<typeof create>, role: string) =>
  r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === role);
const tabs = (r: ReturnType<typeof create>) => host(r, 'tab');
const texts = (n: ReactTestInstance) => n.findAllByType(Text).map((t) => t.props.children);
const press = (tab: ReactTestInstance) => act(() => tab.props.onClick({ stopPropagation() {} }));
const underline = (tab: ReactTestInstance) => StyleSheet.flatten(tab.props.style).borderBottomColor;

const ITEMS: TabItem[] = [
  { id: 'menu', label: 'Menu' },
  { id: 'events', label: 'Events', disabled: true },
  { id: 'bulletins', label: 'Bulletins', count: 1284 },
];

describe('Tabs (C6)', () => {
  test('each tab draws its label, and a count with a comma from four digits; no count, no pill', () => {
    const r = render(<Tabs tabs={ITEMS} currentId="menu" onSelect={() => {}} />);
    expect(tabs(r).map(texts)).toEqual([['Menu'], ['Events'], ['Bulletins', '1,284']]);
    expect(tabs(r)[2].props.accessibilityLabel).toBe('Bulletins, 1,284');
  });

  test('only the current tab is selected and underlined in tomato', () => {
    const r = render(<Tabs tabs={ITEMS} currentId="bulletins" onSelect={() => {}} />);
    expect(tabs(r).map((t) => t.props.accessibilityState.selected)).toEqual([false, false, true]);
    expect(tabs(r).map((t) => underline(t) === palette.tomato)).toEqual([false, false, true]);
  });

  test('a press reports the tab, and a disabled tab is announced and reports nothing', () => {
    const onSelect = jest.fn();
    const r = render(<Tabs tabs={ITEMS} currentId="menu" onSelect={onSelect} />);
    press(tabs(r)[1]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(tabs(r)[1].props.accessibilityState.disabled).toBe(true);
    press(tabs(r)[2]);
    expect(onSelect.mock.calls).toEqual([['bulletins']]);
  });

  test('a selected tab off either edge is scrolled just into view; one in view does not move the row', () => {
    const items: TabItem[] = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
    ];
    const el = (currentId: string) => <Tabs tabs={items} currentId={currentId} onSelect={() => {}} />;
    // Opens on the last tab, as a deep link would.
    const r = render(el('c'));
    const scrollTo = jest.fn();
    r.root.findByType(ScrollView).instance.scrollTo = scrollTo;
    const layout = (node: ReactTestInstance, x: number, width: number) =>
      act(() => node.props.onLayout({ nativeEvent: { layout: { x, y: 0, width, height: 44 } } }));
    // A 200px row holding 262px of content, with the default 16px inset.
    layout(tabs(r)[0], 16, 50);
    layout(tabs(r)[1], 86, 60);
    layout(tabs(r)[2], 166, 80);
    layout(host(r, 'tablist')[0], 0, 200);
    expect(scrollTo.mock.calls).toEqual([[{ x: 62, animated: false }]]);

    scrollTo.mockClear();
    act(() => r.update(el('b')));
    expect(scrollTo).not.toHaveBeenCalled();
    act(() => r.update(el('a')));
    expect(scrollTo.mock.calls).toEqual([[{ x: 0, animated: true }]]);
  });

  test('after a drag, layout changes leave the row alone until another tab is chosen', () => {
    const items: TabItem[] = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ];
    const el = (currentId: string) => <Tabs tabs={items} currentId={currentId} onSelect={() => {}} />;
    const r = render(el('b'));
    const scrollTo = jest.fn();
    const row = r.root.findByType(ScrollView);
    row.instance.scrollTo = scrollTo;
    const layout = (node: ReactTestInstance, x: number, width: number) =>
      act(() => node.props.onLayout({ nativeEvent: { layout: { x, y: 0, width, height: 44 } } }));
    layout(tabs(r)[0], 16, 50);
    layout(tabs(r)[1], 266, 60);
    layout(host(r, 'tablist')[0], 0, 200);
    scrollTo.mockClear();

    // The user drags back to the start, leaving the selected tab off screen.
    act(() => row.props.onScrollBeginDrag());
    act(() => row.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 0 } } }));
    act(() => row.props.onContentSizeChange(380, 44));
    layout(tabs(r)[1], 286, 80);
    layout(host(r, 'tablist')[0], 0, 210);
    expect(scrollTo).not.toHaveBeenCalled();

    act(() => r.update(el('a')));
    scrollTo.mockClear();
    layout(tabs(r)[0], 300, 50);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
