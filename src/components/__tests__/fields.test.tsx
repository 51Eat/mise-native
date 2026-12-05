import { createRef } from 'react';
import { act, create } from 'react-test-renderer';
import { Platform, StyleSheet, Switch as RNSwitch, TextInput as RNTextInput } from 'react-native';
import { Switch } from '../Switch';
import { TextField } from '../TextField';
import { TextInput } from '../TextInput';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType('Text' as never).map((t) => t.props.children);

describe('TextInput', () => {
  test('draws Crimson Pro unless told otherwise, with pine selection and an ink-3 placeholder', () => {
    const r = render(<TextInput testID="i" />);
    const props = r.root.findByType(RNTextInput).props;
    expect(StyleSheet.flatten(props.style)).toMatchObject({ fontFamily: 'CrimsonPro_400Regular', fontSize: 16, color: '#49423d' });
    expect(props.selectionColor).toBe('#4a6843');
    expect(props.placeholderTextColor).toBe('rgba(73, 66, 61, 0.48)');
  });

  test('a caller style wins over the defaults', () => {
    const r = render(<TextInput testID="i" style={{ fontSize: 20 }} />);
    expect(StyleSheet.flatten(r.root.findByType(RNTextInput).props.style).fontSize).toBe(20);
  });
});

describe('TextInput focus ring', () => {
  const input = (r: ReturnType<typeof create>) => r.root.findByType(RNTextInput);
  const style = (r: ReturnType<typeof create>) => StyleSheet.flatten(input(r).props.style);

  test('focus draws the 3px pine ring, inset so overflow:hidden parents cannot clip it; blur removes it', () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const r = render(<TextInput onFocus={onFocus} onBlur={onBlur} />);
    expect(style(r).outlineWidth).toBe(0);
    act(() => input(r).props.onFocus({}));
    expect(style(r)).toMatchObject({ outlineWidth: 3, outlineColor: '#4a6843', outlineOffset: -3 });
    expect(onFocus).toHaveBeenCalledTimes(1);
    act(() => input(r).props.onBlur({}));
    expect(style(r).outlineWidth).toBe(0);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  test('focus changes only outlineWidth (0 to 3): the same style keys in every state, so Android neither swaps the background at focus and shifts the text, nor skips the repaint', () => {
    const r = render(<TextInput />);
    const rest = style(r);
    act(() => input(r).props.onFocus({}));
    const focused = style(r);
    expect(Object.keys(focused).sort()).toEqual(Object.keys(rest).sort());
    const changed = Object.keys(rest).filter((k) => (rest as Record<string, unknown>)[k] !== (focused as Record<string, unknown>)[k]);
    expect(changed).toEqual(['outlineWidth']);
    // radius, colour and offset are present before the first focus, so the background swap happens once, before layout
    expect(rest).toMatchObject({ borderRadius: 6, outlineWidth: 0, outlineColor: '#4a6843', outlineStyle: 'solid', outlineOffset: -3 });
  });

  test('invalid: the ring is full-strength tomato from the first render and only its width changes on focus, so the error border is not covered by pine', () => {
    const r = render(<TextInput invalid />);
    expect(style(r)).toMatchObject({ outlineWidth: 0, outlineColor: '#b84328' });
    act(() => input(r).props.onFocus({}));
    expect(style(r)).toMatchObject({ outlineWidth: 3, outlineColor: '#b84328' });
    act(() => input(r).props.onBlur({}));
    expect(style(r).outlineWidth).toBe(0);
  });

  test('invalid does not reach the native input as a prop', () => {
    const r = render(<TextInput invalid />);
    expect(input(r).props.invalid).toBeUndefined();
  });

  test('focusRing={false} draws none', () => {
    const r = render(<TextInput focusRing={false} />);
    act(() => input(r).props.onFocus({}));
    expect(style(r).outlineWidth).toBeUndefined();
    expect(style(r).borderRadius).toBeUndefined();
  });

  test('inside a TextField the box has the ring and the input does not, so there is one ring', () => {
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} />);
    act(() => input(r).props.onFocus({}));
    expect(style(r).outlineWidth).toBeUndefined();
  });
});

describe('TextInput focus ring on Android (overlay in a wrapper)', () => {
  type Json = { type: string; props: { style?: unknown; pointerEvents?: string }; children: Json[] | null };
  const android = (run: () => void) => {
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    try {
      run();
    } finally {
      spy.restore();
    }
  };
  const tree = (r: ReturnType<typeof create>) => r.toJSON() as Json;
  const flat = (n: Json) => StyleSheet.flatten(n.props.style as never) as Record<string, unknown>;
  const inputNode = (r: ReturnType<typeof create>) => tree(r).children!.find((c) => c.type === 'TextInput')!;
  const overlay = (r: ReturnType<typeof create>) => tree(r).children!.find((c) => c.type !== 'TextInput');
  const focus = (r: ReturnType<typeof create>) => act(() => r.root.findByType(RNTextInput).props.onFocus({}));

  test('the layout keys of style go on the wrapper, everything else stays on the input', () => {
    android(() => {
      const r = render(
        <TextInput
          style={{ margin: 4, marginTop: 8, flex: 1, alignSelf: 'stretch', position: 'absolute', top: 2, width: 200, maxWidth: 300, zIndex: 2, height: 52, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10, backgroundColor: '#fff' }}
        />,
      );
      expect(flat(tree(r))).toEqual({ margin: 4, marginTop: 8, flex: 1, alignSelf: 'stretch', position: 'absolute', top: 2, width: 200, maxWidth: 300, zIndex: 2 });
      expect(flat(inputNode(r))).toMatchObject({ flex: 1, height: 52, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10, backgroundColor: '#fff', fontFamily: 'CrimsonPro_400Regular', fontSize: 16 });
      // `flex` is also on the input here, as 1: see the flex-fill test below
      for (const key of ['margin', 'marginTop', 'alignSelf', 'position', 'top', 'width', 'maxWidth', 'zIndex']) expect(flat(inputNode(r))[key]).toBeUndefined();
    });
  });

  test('a multiline input with flex: 1 in a fixed-height column: the wrapper takes the flex and the input fills the wrapper', () => {
    android(() => {
      const r = render(<TextInput multiline style={{ flex: 1, minHeight: 96, padding: 12, textAlignVertical: 'top' }} />);
      expect(flat(tree(r))).toEqual({ flex: 1 });
      expect(flat(inputNode(r))).toMatchObject({ flex: 1, minHeight: 96, padding: 12 });
    });
  });

  test.each([
    ['flexGrow', { flexGrow: 1 }],
    ['flexBasis', { flexBasis: 120 }],
  ])('%s on the wrapper also makes the input fill it', (_name, extra) => {
    android(() => {
      const r = render(<TextInput style={extra} />);
      expect(flat(inputNode(r)).flex).toBe(1);
    });
  });

  test('without a growing key the input gets no flex, so it keeps its own height; height stays on the input', () => {
    android(() => {
      for (const style of [{ height: 52 }, { flex: 0, height: 52 }, { flexShrink: 1, alignSelf: 'stretch' as const, height: 52 }]) {
        const r = render(<TextInput style={style} />);
        expect(flat(inputNode(r)).flex).toBeUndefined();
        expect(flat(inputNode(r)).height).toBe(52);
      }
    });
  });

  test('the EditText gets no outline or radius of its own, which is what shifted the text', () => {
    android(() => {
      const r = render(<TextInput />);
      const keys = Object.keys(flat(inputNode(r)));
      expect(keys.filter((k) => k.startsWith('outline') || k === 'borderRadius')).toEqual([]);
      focus(r);
      expect(Object.keys(flat(inputNode(r))).sort()).toEqual(keys.sort());
    });
  });

  test('the overlay exists only while focused: 3px full-strength pine, inset over the whole input, touches pass through', () => {
    android(() => {
      const r = render(<TextInput />);
      expect(overlay(r)).toBeUndefined();
      focus(r);
      const o = overlay(r)!;
      expect(o.props.pointerEvents).toBe('none');
      expect(flat(o)).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 3, borderColor: '#4a6843', borderRadius: 6 });
      act(() => r.root.findByType(RNTextInput).props.onBlur({}));
      expect(overlay(r)).toBeUndefined();
    });
  });

  test('the overlay covers the input\'s own laid-out frame, not the wrapper, and follows it when it changes', () => {
    android(() => {
      const r = render(<TextInput />);
      focus(r);
      // before any layout: the whole wrapper
      expect(flat(overlay(r)!)).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
      // the input rounds one pixel row lower than its wrapper: y 0.38dp, same height
      act(() => r.root.findByType(RNTextInput).props.onLayout({ nativeEvent: { layout: { x: 0, y: 0.38, width: 300, height: 47.62 } } }));
      expect(flat(overlay(r)!)).toEqual(expect.objectContaining({ position: 'absolute', left: 0, top: 0.38, width: 300, height: 47.62, borderWidth: 3 }));
      expect(flat(overlay(r)!).bottom).toBeUndefined();
      act(() => r.root.findByType(RNTextInput).props.onLayout({ nativeEvent: { layout: { x: 4, y: 1, width: 280, height: 96 } } }));
      expect(flat(overlay(r)!)).toMatchObject({ left: 4, top: 1, width: 280, height: 96 });
    });
  });

  test('a caller onLayout still runs on Android', () => {
    android(() => {
      const onLayout = jest.fn();
      const r = render(<TextInput onLayout={onLayout} />);
      const event = { nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 40 } } };
      act(() => r.root.findByType(RNTextInput).props.onLayout(event));
      expect(onLayout).toHaveBeenCalledWith(event);
    });
  });

  test('invalid: the overlay is tomato', () => {
    android(() => {
      const r = render(<TextInput invalid />);
      focus(r);
      expect(flat(overlay(r)!).borderColor).toBe('#b84328');
    });
  });

  test('the overlay follows the radius the caller gave the input', () => {
    android(() => {
      const r = render(<TextInput style={{ borderRadius: 14 }} />);
      focus(r);
      expect(flat(overlay(r)!).borderRadius).toBe(14);
    });
  });

  test('focusRing={false} adds no wrapper and no overlay', () => {
    android(() => {
      const r = render(<TextInput focusRing={false} style={{ margin: 4 }} />);
      focus(r);
      expect(tree(r).type).toBe('TextInput');
      expect(flat(tree(r)).margin).toBe(4);
    });
  });

  test('props, callbacks and the forwarded ref are the same as without the wrapper', () => {
    android(() => {
      const onFocus = jest.fn();
      const onBlur = jest.fn();
      const ref = createRef<RNTextInput>();
      const r = render(<TextInput ref={ref} placeholder="Name" maxLength={20} onFocus={onFocus} onBlur={onBlur} />);
      expect(ref.current).not.toBeNull();
      const props = r.root.findByType(RNTextInput).props;
      expect(props).toMatchObject({ placeholder: 'Name', maxLength: 20, selectionColor: '#4a6843' });
      focus(r);
      expect(onFocus).toHaveBeenCalledTimes(1);
      act(() => r.root.findByType(RNTextInput).props.onBlur({}));
      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  test('inside a TextField on Android there is one ring, on the field box, and no wrapper or overlay', () => {
    android(() => {
      const r = render(<TextField label="Price" value="" onChangeText={() => {}} />);
      focus(r);
      const rings = r.root.findAll((n) => typeof n.type === 'string' && (StyleSheet.flatten(n.props.style) as Record<string, unknown> | undefined)?.borderWidth === 3);
      expect(rings).toHaveLength(0);
      expect(r.root.findAll((n) => typeof n.type === 'string' && (StyleSheet.flatten(n.props.style) as Record<string, unknown> | undefined)?.outlineWidth === 3)).not.toHaveLength(0);
    });
  });

  test('iOS keeps the outline path: no wrapper, no overlay', () => {
    const r = render(<TextInput />);
    focus(r);
    expect(tree(r).type).toBe('TextInput');
    expect(flat(tree(r))).toMatchObject({ outlineWidth: 3, outlineOffset: -3 });
  });
});

describe('TextField', () => {
  const input = (r: ReturnType<typeof create>) => r.root.findByType(RNTextInput);
  /** The bordered row around the input. */
  const boxStyle = (r: ReturnType<typeof create>) =>
    StyleSheet.flatten(r.root.findAll((n) => typeof n.type === 'string' && StyleSheet.flatten(n.props.style)?.borderWidth === 1)[0].props.style);

  test('the label names the input for screen readers', () => {
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} testID="i" />);
    expect(input(r).props.accessibilityLabel).toBe('Price');
  });

  test('an error replaces the help line', () => {
    const r = render(<TextField label="Price" help="In dollars." error="Enter a price like 4.50" value="" onChangeText={() => {}} testID="i" />);
    expect(texts(r)).toContain('Enter a price like 4.50');
    expect(texts(r)).not.toContain('In dollars.');
  });

  test('help shows when there is no error', () => {
    const r = render(<TextField label="Price" help="In dollars." value="" onChangeText={() => {}} testID="i" />);
    expect(texts(r)).toContain('In dollars.');
  });

  test('an empty error string shows nothing', () => {
    const r = render(<TextField label="Price" error="" value="" onChangeText={() => {}} testID="i" />);
    expect(texts(r)).toEqual(['Price']);
  });

  test('focus gives the control the pine border and 3px ring; blur removes them and onFocus still fires', () => {
    const onFocus = jest.fn();
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} onFocus={onFocus} testID="i" />);
    const box = () => boxStyle(r);
    expect(box().outlineWidth).toBe(0);
    act(() => input(r).props.onFocus({}));
    expect(box()).toMatchObject({ borderColor: '#4a6843', outlineWidth: 3, outlineColor: 'rgba(74, 104, 67, 0.45)' });
    expect(onFocus).toHaveBeenCalledTimes(1);
    act(() => input(r).props.onBlur({}));
    expect(box().outlineWidth).toBe(0);
  });

  test('error wins over focus: a focused field with an error keeps the tomato border and gets a tomato ring', () => {
    const r = render(<TextField label="Price" error="Enter a price" value="" onChangeText={() => {}} testID="i" />);
    const box = () => boxStyle(r);
    expect(box().borderColor).toBe('#b84328');
    act(() => input(r).props.onFocus({}));
    expect(box()).toMatchObject({ borderColor: '#b84328', outlineWidth: 3, outlineColor: 'rgba(184, 67, 40, 0.45)' });
    act(() => input(r).props.onBlur({}));
    expect(box().borderColor).toBe('#b84328');
    expect(box().outlineWidth).toBe(0);
  });

  test('the box has the same style keys at rest, focused and invalid, and only the values change', () => {
    const r = render(<TextField label="Price" value="" onChangeText={() => {}} />);
    const keys = () => Object.keys(boxStyle(r)).sort();
    const rest = keys();
    act(() => input(r).props.onFocus({}));
    expect(keys()).toEqual(rest);
    act(() => r.update(<TextField label="Price" error="Enter a price" value="" onChangeText={() => {}} />));
    expect(keys()).toEqual(rest);
  });

  test('once the error is fixed, focus is pine again', () => {
    const r = render(<TextField label="Price" error="Enter a price" value="" onChangeText={() => {}} />);
    act(() => input(r).props.onFocus({}));
    act(() => r.update(<TextField label="Price" error={null} value="4.50" onChangeText={() => {}} />));
    expect(boxStyle(r)).toMatchObject({ borderColor: '#4a6843', outlineColor: 'rgba(74, 104, 67, 0.45)' });
  });

  test('the control is 40px, radius 6, and a disabled field is not editable', () => {
    const r = render(<TextField label="Price" editable={false} value="" onChangeText={() => {}} testID="i" />);
    expect(boxStyle(r)).toMatchObject({ minHeight: 40, borderRadius: 6, backgroundColor: '#f3ede3' });
    expect(input(r).props.editable).toBe(false);
  });

  test('a prefix is drawn but not part of the value', () => {
    const r = render(<TextField label="Site" prefix="https://" value="51eat.co" onChangeText={() => {}} testID="i" />);
    expect(texts(r)).toContain('https://');
    expect(input(r).props.value).toBe('51eat.co');
  });

  test('inputComponent swaps the input, for masks, which still get Mise font, placeholder and selection', () => {
    const Masked = jest.fn((_props: object) => null);
    render(<TextField label="Phone" inputComponent={Masked} value="" onChangeText={() => {}} />);
    const props = Masked.mock.calls[0][0] as { accessibilityLabel: string; placeholderTextColor: string; selectionColor: string; style: object };
    expect(props).toMatchObject({ accessibilityLabel: 'Phone', placeholderTextColor: 'rgba(73, 66, 61, 0.48)', selectionColor: '#4a6843' });
    expect(StyleSheet.flatten(props.style)).toMatchObject({ fontFamily: 'CrimsonPro_400Regular', fontSize: 16, color: '#49423d' });
  });
});

describe('Switch', () => {
  test('on is pine, off is fleece-strong', () => {
    const r = render(<Switch value onValueChange={() => {}} />);
    const p = r.root.findByType(RNSwitch).props;
    expect(p.trackColor).toEqual({ false: '#c3ae8d', true: '#4a6843' });
    expect(p.ios_backgroundColor).toBe('#c3ae8d');
  });

  test('Android: the off track is a darker blend (#7c7773), 4.1:1 against the milk thumb; iOS keeps fleece-strong', () => {
    const spy = jest.replaceProperty(Platform, 'OS', 'android');
    const r = render(<Switch value={false} onValueChange={() => {}} />);
    spy.restore();
    expect(r.root.findByType(RNSwitch).props.trackColor).toEqual({ false: '#7c7773', true: '#4a6843' });
    expect(r.root.findByType(RNSwitch).props.thumbColor).toBe('#f9f6f1');
  });

  test('passes props through, including disabled', () => {
    const r = render(<Switch value={false} disabled onValueChange={() => {}} />);
    expect(r.root.findByType(RNSwitch).props.disabled).toBe(true);
  });
});
