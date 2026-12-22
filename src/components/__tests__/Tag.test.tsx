import { act, create } from 'react-test-renderer';
import { StyleSheet, Text, View } from 'react-native';
import { Tag, type TagProps } from '../..';

const render = (props: TagProps) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Tag {...props} />);
  });
  return {
    text: r.root.findByType(Text),
    box: StyleSheet.flatten(r.root.findByType(View).props.style),
  };
};

describe('Tag', () => {
  test.each([
    [undefined, '#7c5e3c'],
    ['attribute', '#7c5e3c'],
    ['category', '#c97334'],
  ] as const)('tone %s draws the label in %s', (tone, color) => {
    const { text } = render({ label: 'Certified organic', tone });
    expect(text.props.children).toBe('Certified organic');
    expect(StyleSheet.flatten(text.props.style).color).toBe(color);
  });

  test('is a hairline pill with no fill, and the caller can place it', () => {
    const { box } = render({ label: 'Bread', style: { marginTop: 8 } });
    expect(box).toMatchObject({ borderRadius: 999, borderWidth: 1, borderColor: '#d8cbb6', alignSelf: 'flex-start', marginTop: 8 });
    expect(box.backgroundColor).toBeUndefined();
  });
});
