import { act, create } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { Stepper, type StepperProps } from '../Stepper';

function setup(props: Partial<StepperProps> & { value: number }) {
  const onChange = jest.fn();
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Stepper onChange={onChange} testID="s" {...props} />);
  });
  const host = (testID: string) => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === testID)[0];
  const press = (side: 'decrease' | 'increase') => act(() => host(`s-${side}`).props.onClick?.({ stopPropagation() {} }));
  const adjust = (actionName: 'increment' | 'decrement') => act(() => host('s').props.onAccessibilityAction({ nativeEvent: { actionName } }));
  const off = () => [host('s-decrease'), host('s-increase')].map((n) => n.props.accessibilityState.disabled);
  return { r, onChange, host, press, adjust, off };
}

/** What a press on each side, then each screen reader action, asked for. */
function changes(props: Partial<StepperProps> & { value: number }) {
  const s = setup(props);
  const taken = (run: () => void) => {
    s.onChange.mockClear();
    run();
    return s.onChange.mock.calls[0]?.[0] ?? null;
  };
  return {
    off: s.off(),
    press: [taken(() => s.press('decrease')), taken(() => s.press('increase'))],
    adjust: [taken(() => s.adjust('decrement')), taken(() => s.adjust('increment'))],
  };
}

describe('Stepper limits', () => {
  test.each<[string, Partial<StepperProps> & { value: number }, (number | null)[]]>([
    ['moves by one by default', { value: 3 }, [2, 4]],
    ['stops at 0 by default', { value: 0 }, [null, 1]],
    ['stops at min', { value: 1, min: 1, max: 5 }, [null, 2]],
    ['stops at max', { value: 5, min: 1, max: 5 }, [4, null]],
    ['lands on the limit when a step would pass it', { value: 4, min: 2, max: 6, step: 3 }, [2, 6]],
    ['comes down one step, not straight to max, from over it', { value: 8, max: 5 }, [7, null]],
    ['goes up to min from under it', { value: 0, min: 4 }, [null, 4]],
    ['has nowhere to go when max is 0', { value: 0, max: 0 }, [null, null]],
    ['keeps float noise out of fractional steps', { value: 0.2, step: 0.1 }, [0.1, 0.3]],
  ])('%s, by press and by screen reader', (_, props, expected) => {
    const got = changes(props);
    expect(got.press).toEqual(expected);
    expect(got.adjust).toEqual(expected);
    expect(got.off).toEqual(expected.map((v) => v === null));
  });

  test('disabled changes nothing, and both buttons are off', () => {
    expect(changes({ value: 3, disabled: true })).toEqual({ off: [true, true], press: [null, null], adjust: [null, null] });
  });

  test('working changes nothing and is busy, but still looks as at rest', () => {
    expect(changes({ value: 3, working: true })).toMatchObject({ press: [null, null], adjust: [null, null] });
    const drawn = (props: { working?: boolean }) => {
      const { host } = setup({ value: 3, ...props });
      return ['s-decrease', 's-increase'].map((id) => StyleSheet.flatten(host(id).findAll((n) => typeof n.type === 'string')[1].props.style));
    };
    expect(drawn({ working: true })).toEqual(drawn({}));
    expect(setup({ value: 3, working: true }).host('s').props.accessibilityState).toEqual({ disabled: false, busy: true });
  });
});

describe('Stepper accessibility', () => {
  test('is one adjustable element that reads the formatted value', () => {
    const { host } = setup({ value: 1.5, step: 0.5, format: (n) => `${n} lb`, accessibilityLabel: 'Flour' });
    expect(host('s').props).toMatchObject({
      accessible: true,
      accessibilityRole: 'adjustable',
      accessibilityLabel: 'Flour',
      accessibilityValue: { text: '1.5 lb' },
      accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    });
  });

  test('TalkBack skips the two buttons in favour of the row', () => {
    const { host } = setup({ value: 1 });
    for (const side of ['decrease', 'increase']) expect(host(`s-${side}`).props.importantForAccessibility).toBe('no-hide-descendants');
  });

  test('each target is 44px square', () => {
    const { host } = setup({ value: 1 });
    for (const side of ['decrease', 'increase']) {
      expect(StyleSheet.flatten(host(`s-${side}`).props.style)).toMatchObject({ width: 44, height: 44 });
    }
  });
});
