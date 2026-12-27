import { createRef } from 'react';
import { act, create, type ReactTestRendererJSON } from 'react-test-renderer';
import { Platform, StyleSheet, Switch as RNSwitch, TextInput as RNTextInput, View } from 'react-native';
import { Switch } from '../Switch';
import { TextField } from '../TextField';
import { TextInput } from '../TextInput';
import { ForcedStateContext } from '../../lib/forcedState';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType('Text' as never).map((t) => t.props.children);

const input = (r: ReturnType<typeof create>) => r.root.findByType(RNTextInput);
const inputStyle = (r: ReturnType<typeof create>) => StyleSheet.flatten(input(r).props.style) as Record<string, unknown>;
/** The bordered box: the one host View that carries the ring's keys. */
const boxStyle = (r: ReturnType<typeof create>) => {
  const boxes = r.root.findAll((n) => typeof n.type === 'string' && (StyleSheet.flatten(n.props.style) as Record<string, unknown> | undefined)?.outlineStyle === 'solid');
  expect(boxes).toHaveLength(1);
  return StyleSheet.flatten(boxes[0].props.style) as Record<string, unknown>;
};
const focus = (r: ReturnType<typeof create>) => act(() => input(r).props.onFocus({}));
const blur = (r: ReturnType<typeof create>) => act(() => input(r).props.onBlur({}));
const onAndroid = (run: () => void) => {
  const spy = jest.replaceProperty(Platform, 'OS', 'android');
  try {
    run();
  } finally {
    spy.restore();
  }
};

describe('TextInput: the standard', () => {
  test('at rest: a 40px paper box, 1px border-control, radius 12, 12px sides; Crimson Pro 16 in ink-1, ink-3 placeholder, pine selection', () => {
    const r = render(<TextInput />);
    expect(boxStyle(r)).toMatchObject({
      minHeight: 40,
      borderWidth: 1,
      borderColor: '#a18556',
      borderRadius: 12,
      backgroundColor: '#ffffff',
      paddingHorizontal: 12,
      outlineWidth: 0,
    });
    expect(inputStyle(r)).toMatchObject({ fontFamily: 'CrimsonPro_400Regular', fontSize: 16, color: '#49423d', flex: 1, paddingVertical: 0, paddingHorizontal: 0 });
    expect(input(r).props.placeholderTextColor).toBe('rgba(73, 66, 61, 0.48)');
    expect(input(r).props.selectionColor).toBe('#4a6843');
  });

  test('a caller cannot change the placeholder or selection colour', () => {
    const r = render(<TextInput {...({ placeholderTextColor: '#d2bfa2', selectionColor: '#b84328' } as object)} />);
    expect(input(r).props.placeholderTextColor).toBe('rgba(73, 66, 61, 0.48)');
    expect(input(r).props.selectionColor).toBe('#4a6843');
  });

  test('focus: pine border and the 3px pine ring at 45%, outside the box; blur removes them; the callbacks still run', () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const r = render(<TextInput onFocus={onFocus} onBlur={onBlur} />);
    focus(r);
    expect(boxStyle(r)).toMatchObject({ borderColor: '#4a6843', outlineWidth: 3, outlineColor: 'rgba(74, 104, 67, 0.45)', outlineOffset: 0 });
    expect(onFocus).toHaveBeenCalledTimes(1);
    blur(r);
    expect(boxStyle(r)).toMatchObject({ borderColor: '#a18556', outlineWidth: 0 });
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  test('a workbench story that forces focus gets the focused box without a tap', () => {
    const r = render(
      <ForcedStateContext.Provider value="focus">
        <TextInput />
      </ForcedStateContext.Provider>,
    );
    expect(boxStyle(r)).toMatchObject({ borderColor: '#4a6843', outlineWidth: 3 });
  });

  test('invalid: tomato border; focused, the border stays tomato and the ring is tomato at 45%', () => {
    const r = render(<TextInput invalid />);
    expect(boxStyle(r)).toMatchObject({ borderColor: '#b84328', outlineWidth: 0 });
    focus(r);
    expect(boxStyle(r)).toMatchObject({ borderColor: '#b84328', outlineWidth: 3, outlineColor: 'rgba(184, 67, 40, 0.45)' });
    expect(input(r).props.invalid).toBeUndefined();
  });

  test('disabled (editable false): tint fill, the lighter border, ink-2 text', () => {
    const r = render(<TextInput editable={false} value="4.50" />);
    expect(boxStyle(r)).toMatchObject({ backgroundColor: '#f3ede3', borderColor: '#e7ded0' });
    expect(inputStyle(r).color).toBe('rgba(73, 66, 61, 0.76)');
    expect(input(r).props.editable).toBe(false);
  });

  test('the box has the same style keys at rest, focused, invalid and disabled; only the values change', () => {
    const keys = (r: ReturnType<typeof create>) => Object.keys(boxStyle(r)).sort();
    const r = render(<TextInput />);
    const rest = keys(r);
    focus(r);
    expect(keys(r)).toEqual(rest);
    act(() => r.update(<TextInput invalid />));
    expect(keys(r)).toEqual(rest);
    expect(keys(render(<TextInput editable={false} />))).toEqual(rest);
  });

  test('Android draws the same box with the ring on it: the EditText gets no border, radius or outline, and no keys change on focus', () => {
    onAndroid(() => {
      const r = render(<TextInput />);
      const keys = Object.keys(inputStyle(r));
      expect(keys.filter((k) => k.startsWith('outline') || k.startsWith('border'))).toEqual([]);
      focus(r);
      expect(Object.keys(inputStyle(r)).sort()).toEqual(keys.sort());
      expect(boxStyle(r)).toMatchObject({ outlineWidth: 3, borderColor: '#4a6843' });
    });
  });

  test('style places the box, the outermost view; the ref, props and testID reach the input', () => {
    const ref = createRef<RNTextInput>();
    const r = render(<TextInput ref={ref} testID="name" placeholder="Name" maxLength={20} style={{ flex: 1, marginTop: 8, width: 200 }} />);
    const root = r.toJSON() as ReactTestRendererJSON;
    expect(root.type).toBe('View');
    expect(StyleSheet.flatten(root.props.style as never)).toMatchObject({ flex: 1, marginTop: 8, width: 200, borderRadius: 12 });
    expect(inputStyle(r).marginTop).toBeUndefined();
    expect(inputStyle(r).width).toBeUndefined();
    expect(ref.current).not.toBeNull();
    expect(input(r).props).toMatchObject({ testID: 'name', placeholder: 'Name', maxLength: 20 });
  });

  test('a multiline note: at least 96 tall, text from the top', () => {
    const r = render(<TextInput multiline />);
    expect(boxStyle(r).minHeight).toBe(96);
    expect(inputStyle(r)).toMatchObject({ textAlignVertical: 'top', paddingVertical: 10 });
  });

  test('a prefix is drawn in the box but is not part of the value', () => {
    const r = render(<TextInput prefix="https://" value="51eat.co" />);
    expect(texts(r)).toContain('https://');
    expect(input(r).props.value).toBe('51eat.co');
  });

  test('inputComponent swaps the input (a mask) and still gets the standard text, placeholder and selection', () => {
    const Masked = jest.fn((_props: object) => null);
    render(<TextInput inputComponent={Masked} {...({ mask: ['(', /\d/] } as object)} />);
    const props = Masked.mock.calls[0][0] as { mask: unknown; placeholderTextColor: string; selectionColor: string; style: object };
    expect(props).toMatchObject({ mask: ['(', /\d/], placeholderTextColor: 'rgba(73, 66, 61, 0.48)', selectionColor: '#4a6843' });
    expect(StyleSheet.flatten(props.style)).toMatchObject({ fontFamily: 'CrimsonPro_400Regular', fontSize: 16, color: '#49423d' });
  });
});

describe('TextInput variants', () => {
  const icons = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.props.name === 'string' && n.props.tintColor !== undefined && typeof n.type !== 'string').map((n) => n.props.name);

  test('search: the standard box with a magnifier, a search key and no autocorrect; the caller can still change the key', () => {
    const r = render(<TextInput variant="search" value="" />);
    expect(boxStyle(r)).toMatchObject({ minHeight: 40, borderRadius: 12, borderWidth: 1 });
    expect(icons(r)).toEqual(['magnifyingglass']);
    expect(input(r).props).toMatchObject({ returnKeyType: 'search', autoCorrect: false, accessibilityRole: 'search' });
    expect(input(render(<TextInput variant="search" returnKeyType="go" />)).props.returnKeyType).toBe('go');
  });

  test('search: a spinner replaces the magnifier while searching', () => {
    const r = render(<TextInput variant="search" searching />);
    expect(icons(r)).toEqual([]);
    expect(r.root.findAllByType(require('react-native').ActivityIndicator)).toHaveLength(1);
  });

  test('search: the clear button shows only with onClear and some text, and calls onClear', () => {
    const onClear = jest.fn();
    expect(icons(render(<TextInput variant="search" value="tacos" />))).toEqual(['magnifyingglass']);
    expect(icons(render(<TextInput variant="search" value="" onClear={onClear} />))).toEqual(['magnifyingglass']);
    const r = render(<TextInput variant="search" value="tacos" onClear={onClear} />);
    expect(icons(r)).toEqual(['magnifyingglass', 'xmark.circle.fill']);
    const clear = r.root.find((n) => n.props.accessibilityLabel === 'Clear search' && typeof n.props.onPress === 'function');
    act(() => clear.props.onPress());
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  test('code: capitals, no autocorrect, spellcheck or autofill, in the standard box', () => {
    const r = render(<TextInput variant="code" />);
    expect(input(r).props).toMatchObject({ autoCapitalize: 'characters', autoCorrect: false, spellCheck: false, autoComplete: 'off' });
    expect(boxStyle(r)).toMatchObject({ minHeight: 40, borderRadius: 12 });
  });

  test('quantity: an 84px box, right-aligned digits, a decimal pad unless the caller asks for another', () => {
    const r = render(<TextInput variant="quantity" />);
    expect(boxStyle(r)).toMatchObject({ width: 84, minHeight: 40, borderRadius: 12 });
    expect(inputStyle(r).textAlign).toBe('right');
    expect(input(r).props).toMatchObject({ keyboardType: 'decimal-pad', selectTextOnFocus: true });
    expect(input(render(<TextInput variant="quantity" keyboardType="number-pad" />)).props.keyboardType).toBe('number-pad');
    // A wrapper forwarding an unset prop keeps the variant's default.
    expect(input(render(<TextInput variant="quantity" keyboardType={undefined} />)).props.keyboardType).toBe('decimal-pad');
  });

  test('composer: multiline from one line (40) up to 120 including the border, a trailing send button at the bottom', () => {
    const r = render(<TextInput variant="composer" trailing={<View testID="send" />} />);
    expect(input(r).props.multiline).toBe(true);
    expect(boxStyle(r)).toMatchObject({ minHeight: 40, alignItems: 'flex-end', borderRadius: 12 });
    expect(inputStyle(r)).toMatchObject({ maxHeight: 118, paddingVertical: 8 });
    expect(r.root.findAll((n) => n.props.testID === 'send').length).toBeGreaterThan(0);
  });
});

describe('TextField', () => {
  test('the label names the input for screen readers', () => {
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} />);
    expect(input(r).props.accessibilityLabel).toBe('Price');
  });

  test('an error replaces the help line and turns the box tomato', () => {
    const r = render(<TextField label="Price" help="In dollars." error="Enter a price like 4.50" value="" onChangeText={() => {}} />);
    expect(texts(r)).toContain('Enter a price like 4.50');
    expect(texts(r)).not.toContain('In dollars.');
    expect(boxStyle(r).borderColor).toBe('#b84328');
  });

  test('help shows when there is no error; an empty error string shows nothing', () => {
    expect(texts(render(<TextField label="Price" help="In dollars." value="" onChangeText={() => {}} />))).toContain('In dollars.');
    expect(texts(render(<TextField label="Price" error="" value="" onChangeText={() => {}} />))).toEqual(['Price']);
  });

  test('the box is TextInput\'s: the same standard, the same focus, one ring', () => {
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} />);
    expect(boxStyle(r)).toMatchObject({ minHeight: 40, borderRadius: 12, borderWidth: 1, borderColor: '#a18556', backgroundColor: '#ffffff' });
    focus(r);
    expect(boxStyle(r)).toMatchObject({ borderColor: '#4a6843', outlineWidth: 3 });
  });

  test('once the error is fixed, focus is pine again', () => {
    const r = render(<TextField label="Price" error="Enter a price" value="" onChangeText={() => {}} />);
    focus(r);
    act(() => r.update(<TextField label="Price" error={null} value="4.50" onChangeText={() => {}} />));
    expect(boxStyle(r)).toMatchObject({ borderColor: '#4a6843', outlineColor: 'rgba(74, 104, 67, 0.45)' });
  });

  test('variants and a disabled field pass through', () => {
    const r = render(<TextField label="Code" variant="code" editable={false} value="" onChangeText={() => {}} />);
    expect(input(r).props).toMatchObject({ autoCapitalize: 'characters', editable: false });
    expect(boxStyle(r).backgroundColor).toBe('#f3ede3');
  });
});

describe('Switch', () => {
  test('on is pine, off is fleece-strong', () => {
    const r = render(<Switch value onValueChange={() => {}} />);
    const p = r.root.findByType(RNSwitch).props;
    expect(p.trackColor).toEqual({ false: '#c3ae8d', true: '#4a6843' });
    expect(p.ios_backgroundColor).toBe('#c3ae8d');
  });

  test('Android: the off track is a darker blend (#756f6c), 4.6:1 against the milk thumb; iOS keeps fleece-strong', () => {
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    const r = render(<Switch value={false} onValueChange={() => {}} />);
    spy.restore();
    expect(r.root.findByType(RNSwitch).props.trackColor).toEqual({ false: '#756f6c', true: '#4a6843' });
    expect(r.root.findByType(RNSwitch).props.thumbColor).toBe('#f9f6f1');
  });

  test('passes props through, including disabled', () => {
    const r = render(<Switch value={false} disabled onValueChange={() => {}} />);
    expect(r.root.findByType(RNSwitch).props.disabled).toBe(true);
  });
});
