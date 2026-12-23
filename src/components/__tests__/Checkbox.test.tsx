import { act, create } from 'react-test-renderer';
import { StyleSheet, Text, View } from 'react-native';
import { Checkbox, type CheckboxProps } from '../Checkbox';

const render = (props: Partial<CheckboxProps> = {}) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Checkbox label="Set as default" checked={false} onChange={() => {}} testID="c" {...props} />);
  });
  return r;
};
const target = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'c')[0];
const box = (r: ReturnType<typeof create>) => StyleSheet.flatten(target(r).findAllByType(View)[0].props.style);
const press = (r: ReturnType<typeof create>) =>
  act(() => r.root.findAll((n) => typeof n.props.onPress === 'function')[0].props.onPress({}));

test('is announced as a checkbox with its label and state', () => {
  expect(target(render()).props).toMatchObject({ accessibilityRole: 'checkbox', accessibilityLabel: 'Set as default', accessibilityState: { checked: false, disabled: false } });
  expect(target(render({ checked: true })).props.accessibilityState.checked).toBe(true);
});

test('a press asks for the opposite value', () => {
  const onChange = jest.fn();
  press(render({ onChange }));
  press(render({ onChange, checked: true }));
  expect(onChange.mock.calls).toEqual([[true], [false]]);
});

test('the label is inside a target at least 44 tall', () => {
  const r = render();
  expect(StyleSheet.flatten(target(r).props.style).minHeight).toBe(44);
  expect(target(r).findAllByType(Text).map((t) => t.props.children)).toContain('Set as default');
});

test('unchecked, checked, disabled and error each look different', () => {
  expect(box(render())).toMatchObject({ backgroundColor: '#ffffff', borderColor: '#d8cbb6' });
  expect(box(render({ checked: true }))).toMatchObject({ backgroundColor: '#4a6843', borderColor: '#4a6843' });
  expect(box(render({ checked: true, disabled: true }))).toMatchObject({ backgroundColor: '#f3ede3', borderColor: '#e7ded0' });
  expect(box(render({ error: 'Tick the box.' }))).toMatchObject({ borderColor: '#b84328' });
});

test('the box is 20px with a fixed 4px corner (R3.6), square enough not to read as a radio', () => {
  expect(box(render())).toMatchObject({ width: 20, height: 20, borderRadius: 4 });
});

test('disabled is announced and does not press', () => {
  const r = render({ disabled: true });
  expect(target(r).props.accessibilityState.disabled).toBe(true);
  // Pressable turns `disabled` into the native responder refusing the touch.
  expect(target(r).props.onStartShouldSetResponder()).toBe(false);
});

test('the error is drawn and read with the box', () => {
  const r = render({ error: 'Tick the box.' });
  expect(target(r).props.accessibilityLabel).toBe('Set as default, Tick the box.');
  expect(target(r).findAllByType(Text).map((t) => t.props.children)).toContain('Tick the box.');
});

test('focus draws the 3px pine ring until blur; in error the ring and border are tomato', () => {
  const r = render();
  const focus = (run: 'onFocus' | 'onBlur', x = r) => act(() => target(x).props[run]({}));
  focus('onFocus');
  expect(box(r)).toMatchObject({ outlineWidth: 3, outlineColor: 'rgba(74, 104, 67, 0.45)', borderColor: '#4a6843' });
  focus('onBlur');
  expect(box(r).outlineWidth).toBeUndefined();

  const invalid = render({ error: 'Tick the box.' });
  focus('onFocus', invalid);
  expect(box(invalid)).toMatchObject({ outlineWidth: 3, outlineColor: 'rgba(184, 67, 40, 0.45)', borderColor: '#b84328' });
});
