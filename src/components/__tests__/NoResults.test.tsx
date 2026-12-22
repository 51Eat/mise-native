import { act, create } from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import { palette, surfaces } from '../../tokens.generated';
import { NoResults, type NoResultsProps } from '../NoResults';

const render = (props: Partial<NoResultsProps> = {}) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<NoResults title="Nothing open" action={{ label: 'Widen', onPress: () => {} }} {...props} />);
  });
  return r;
};
const buttons = (r: ReturnType<typeof create>) => r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button');
const drawn = (r: ReturnType<typeof create>, i: number) => StyleSheet.flatten(buttons(r)[i].props.style);
const press = (r: ReturnType<typeof create>, i: number) => act(() => buttons(r)[i].props.onClick({ stopPropagation() {} }));
const texts = (r: ReturnType<typeof create>) => r.root.findAllByType(Text).map((t) => t.props.children);

describe('NoResults (C12): a search or filter found nothing', () => {
  test('names what found nothing as a header, with the message and the one way out', () => {
    const r = render({ message: 'Try a farm.' });
    expect(texts(r)).toEqual(['Nothing open', 'Try a farm.', 'Widen']);
    expect(r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'header')).toHaveLength(1);
    expect(buttons(r)).toHaveLength(1);
  });

  test('each way out runs its own handler', () => {
    const onWiden = jest.fn();
    const onClosed = jest.fn();
    const r = render({ action: { label: 'Widen', onPress: onWiden }, secondaryAction: { label: 'Show closed', onPress: onClosed } });
    press(r, 1);
    expect([onWiden.mock.calls.length, onClosed.mock.calls.length]).toEqual([0, 1]);
    press(r, 0);
    expect([onWiden.mock.calls.length, onClosed.mock.calls.length]).toEqual([1, 1]);
  });

  test('the action is primary unless the screen asks for outline; the second is always outline', () => {
    const second = { label: 'Show closed', onPress: () => {} };
    const r = render({ secondaryAction: second });
    expect(drawn(r, 0).backgroundColor).toBe(palette.tomato);
    expect(drawn(r, 1)).toMatchObject({ borderWidth: 1, borderColor: surfaces.borderStrong });
    const outlined = render({ action: { label: 'Widen', onPress: () => {}, variant: 'outline' } });
    expect(drawn(outlined, 0)).toMatchObject({ borderWidth: 1, borderColor: surfaces.borderStrong });
  });

  test('a working action reads its working label and ignores presses', () => {
    const onPress = jest.fn();
    const r = render({ action: { label: 'Widen', workingLabel: 'Widening', working: true, onPress } });
    expect(buttons(r)[0].props.accessibilityLabel).toBe('Widening');
    expect(buttons(r)[0].props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    press(r, 0);
    expect(onPress).not.toHaveBeenCalled();
  });
});
