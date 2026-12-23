import { act, create } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { Button, buttonAppearance, type ButtonVariant } from '../Button';

const render = (el: React.ReactElement) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  return r;
};
const button = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'b')[0];
const style = (r: ReturnType<typeof create>) => StyleSheet.flatten(button(r).props.style);
const text = (r: ReturnType<typeof create>) => r.root.findAllByType('Text' as never).map((t) => t.props.children);

describe('Button variants (R5 Button)', () => {
  test.each<[ButtonVariant, string, string]>([
    ['primary', '#b84328', '#f9f6f1'],
    ['secondary', '#49423d', '#f9f6f1'],
  ])('%s is a solid fill', (variant, fill, label) => {
    const a = buttonAppearance(variant, 'rest');
    expect([a.backgroundColor, a.labelColor]).toEqual([fill, label]);
  });

  test('outline is a hairline-strong border on nothing; text and textDanger have no border', () => {
    expect(buttonAppearance('outline', 'rest')).toMatchObject({ backgroundColor: 'rgba(0, 0, 0, 0)', borderColor: '#d8cbb6', labelColor: '#49423d' });
    expect(buttonAppearance('text', 'rest').borderColor).toBe('rgba(0, 0, 0, 0)');
    expect(buttonAppearance('textDanger', 'rest').labelColor).toBe('#b84328');
  });

  test('pressed darkens primary to tomato-hover and tints the quiet variants', () => {
    expect(buttonAppearance('primary', 'pressed').backgroundColor).toBe('#a63a20');
    expect(buttonAppearance('outline', 'pressed').backgroundColor).toBe('#f3ede3');
    expect(buttonAppearance('textDanger', 'pressed').backgroundColor).toBe('#f3ede3');
  });

  test('a disabled primary is still the action: tomato at 50% over milk (#d99d8d) with a milk label, not a tan button', () => {
    expect(buttonAppearance('primary', 'disabled')).toMatchObject({ backgroundColor: '#d99d8d', labelColor: '#f9f6f1', opacity: 1 });
    expect(buttonAppearance('primary', 'disabled').backgroundColor).not.toBe(buttonAppearance('primary', 'rest').backgroundColor);
  });

  test('a disabled secondary keeps the fleece fill with a stone label', () => {
    expect(buttonAppearance('secondary', 'disabled')).toMatchObject({ backgroundColor: '#d2bfa2', labelColor: '#49423d' });
  });

  test('textInverse is a milk label for a stone surface, dimmed when pressed or disabled', () => {
    expect(buttonAppearance('textInverse', 'rest')).toMatchObject({ labelColor: '#f9f6f1', opacity: 1 });
    expect(buttonAppearance('textInverse', 'pressed').opacity).toBeLessThan(1);
    expect(buttonAppearance('textInverse', 'disabled')).toMatchObject({ labelColor: '#f9f6f1', opacity: 0.4 });
  });

  test('working looks like rest, not disabled (R19.1)', () => {
    for (const v of ['primary', 'secondary', 'outline', 'text', 'textDanger', 'textInverse'] as const) {
      expect(buttonAppearance(v, 'working')).toEqual(buttonAppearance(v, 'rest'));
    }
  });
});

describe('Button geometry (strict Mise)', () => {
  test('default is 40px tall, radius 12, with hitSlop to 44', () => {
    const r = render(<Button label="Save" onPress={() => {}} testID="b" />);
    expect(style(r)).toMatchObject({ minHeight: 40, borderRadius: 12 });
    expect(button(r).props.hitSlop).toEqual({ top: 2, bottom: 2, left: 0, right: 0 });
  });

  test('compact is 32px tall with hitSlop to 44', () => {
    const r = render(<Button label="Save" size="compact" onPress={() => {}} testID="b" />);
    expect(style(r).minHeight).toBe(32);
    expect(button(r).props.hitSlop).toEqual({ top: 6, bottom: 6, left: 0, right: 0 });
  });

  const labelOf = (props: object) => {
    const r = render(<Button label="Save" onPress={() => {}} testID="b" {...props} />);
    return StyleSheet.flatten(r.root.findAllByType('Text' as never).at(-1)!.props.style);
  };

  test('R24.11: a primary label is 15px caps, still on a 40px button', () => {
    expect(labelOf({})).toMatchObject({ fontSize: 15, textTransform: 'uppercase', fontFamily: 'Gunterz-Bold', lineHeight: 20 });
  });

  test('R24.11: every other variant keeps the 11px label', () => {
    for (const variant of ['secondary', 'outline', 'text', 'textDanger', 'textInverse']) {
      expect(labelOf({ variant })).toMatchObject({ fontSize: 11, textTransform: 'uppercase' });
    }
  });

  test('a compact primary takes the 15px label too, and its line fits inside the 32px height', () => {
    const r = render(<Button label="Save" size="compact" onPress={() => {}} testID="b" />);
    expect(StyleSheet.flatten(r.root.findAllByType('Text' as never).at(-1)!.props.style)).toMatchObject({ fontSize: 15, lineHeight: 20 });
    expect(StyleSheet.flatten(button(r).props.style).minHeight).toBe(32);
    // 20px line + no vertical padding < 32
    expect(StyleSheet.flatten(button(r).props.style).paddingVertical).toBeUndefined();
  });
});

describe('Button behaviour', () => {
  test('a press calls onPress, unless disabled or working', () => {
    const press = (props: object) => {
      const onPress = jest.fn();
      const r = render(<Button label="Save" onPress={onPress} testID="b" {...props} />);
      act(() => button(r).props.onClick({ stopPropagation() {} }));
      return onPress.mock.calls.length;
    };
    expect(press({})).toBe(1);
    expect(press({ disabled: true })).toBe(0);
    expect(press({ working: true })).toBe(0);
  });

  test('working keeps the label (swapping to workingLabel), is busy, and ignores presses', () => {
    const r = render(<Button label="Publish" workingLabel="Publishing" working onPress={() => {}} testID="b" />);
    expect(text(r)).toContain('Publishing');
    expect(button(r).props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    expect(button(r).props.accessibilityLabel).toBe('Publishing');
  });

  test('working with no workingLabel keeps the original label, never a bare spinner', () => {
    const r = render(<Button label="Save" working onPress={() => {}} testID="b" />);
    expect(text(r)).toEqual(['Save']);
  });

  test('the wider label is reserved so PUBLISH → PUBLISHING does not shift neighbours', () => {
    const rest = render(<Button label="Publish" workingLabel="Publishing" onPress={() => {}} testID="b" />);
    const busy = render(<Button label="Publish" workingLabel="Publishing" working onPress={() => {}} testID="b" />);
    // an invisible copy of the wider label first, then the label that is shown
    expect(text(rest)).toEqual(['Publishing', 'Publish']);
    expect(text(busy)).toEqual(['Publishing']);
  });

  test('disabled is announced as disabled and not busy', () => {
    const r = render(<Button label="Save" disabled onPress={() => {}} testID="b" />);
    expect(button(r).props.accessibilityState).toMatchObject({ disabled: true, busy: false });
  });

  test('focus draws the 3px pine ring and blur removes it', () => {
    const r = render(<Button label="Save" onPress={() => {}} testID="b" />);
    expect(style(r).outlineWidth).toBeUndefined();
    act(() => button(r).props.onFocus({}));
    expect(style(r)).toMatchObject({ outlineWidth: 3, outlineColor: 'rgba(74, 104, 67, 0.45)' });
    act(() => button(r).props.onBlur({}));
    expect(style(r).outlineWidth).toBeUndefined();
  });
});
