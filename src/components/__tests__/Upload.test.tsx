import { act, create } from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import { Upload, type UploadProps } from '../Upload';

const URI = 'file:///photo.jpg';

const render = (props: Partial<UploadProps> = {}) => {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(<Upload onPick={() => {}} testID="u" {...props} />);
  });
  return r;
};
type R = ReturnType<typeof render>;
/** What a screen reader meets: the host views with a role. */
const announced = (r: R) =>
  r.root
    .findAll((n) => typeof n.type === 'string' && !!n.props.accessibilityRole)
    .map((n) => `${n.props.accessibilityRole}: ${n.props.accessibilityLabel}`);
const host = (r: R, label: string) => r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === label)[0];
const press = (r: R, label: string) =>
  act(() => {
    // The host's onClick, so that a disabled Pressable ignores it as it would a finger.
    host(r, label).props.onClick({ stopPropagation() {} });
  });
const words = (r: R) => r.root.findAllByType(Text).map((t) => t.props.children);
const bar = (r: R) => r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'upload-progress');

describe('Upload (C13)', () => {
  test.each([
    ['cover', 170, 'Add cover'],
    ['roll', 112, 'Add photo'],
  ] as const)('an empty %s tile is %ipx wide, 112 tall, and picks when pressed', (variant, width, name) => {
    const onPick = jest.fn();
    const r = render({ variant, onPick, onRemove: () => {} });
    const box = r.root.findAll((n) => typeof n.type === 'string' && n.props.testID === 'u')[0];
    expect(StyleSheet.flatten(box.props.style)).toMatchObject({ width, height: 112 });
    expect(announced(r)).toEqual([`button: ${name}`]);
    press(r, name);
    expect(onPick).toHaveBeenCalledTimes(1);
  });

  test('a custom label follows the empty tile\'s words, so the action is still announced', () => {
    expect(announced(render({ accessibilityLabel: 'Photo 2 of 6' }))).toEqual(['button: Add photo, Photo 2 of 6']);
  });

  test('a uri alone is an uploaded photo; only the cover is marked COVER', () => {
    expect(announced(render({ uri: URI }))).toEqual(['image: Photo']);
    expect(words(render({ uri: URI }))).toEqual([]);
    const cover = render({ uri: URI, variant: 'cover' });
    expect(announced(cover)).toEqual(['image: Cover photo']);
    expect(words(cover)).toEqual(['Cover']);
  });

  test('uploading is a busy progress bar with its share, and offers nothing to press', () => {
    const r = render({ uri: URI, status: 'uploading', progress: 0.62, onRemove: () => {}, onRetry: () => {} });
    expect(announced(r)).toEqual(['progressbar: Uploading Photo']);
    expect(host(r, 'Uploading Photo').props.accessibilityState).toMatchObject({ busy: true });
    expect(host(r, 'Uploading Photo').props.accessibilityValue).toEqual({ min: 0, max: 100, now: 62 });
    expect(StyleSheet.flatten(bar(r)[0].props.style).width).toBe('62%');
  });

  test.each([
    [-0.2, '0%'],
    [1.4, '100%'],
  ])('progress %d is held to %s', (progress, width) => {
    expect(StyleSheet.flatten(bar(render({ status: 'uploading', progress }))[0].props.style).width).toBe(width);
  });

  test('a request that reports no progress draws no bar and announces no value', () => {
    const r = render({ uri: URI, status: 'uploading' });
    expect(bar(r)).toHaveLength(0);
    expect(host(r, 'Uploading Photo').props.accessibilityValue?.now).toBeUndefined();
  });

  test('a failed tile with onRetry is a Retry button, and can still be removed', () => {
    const onRetry = jest.fn();
    const onRemove = jest.fn();
    const onPick = jest.fn();
    const r = render({ uri: URI, status: 'error', onRetry, onRemove, onPick, accessibilityLabel: 'Photo 2 of 6' });
    expect(announced(r)).toEqual(["button: Photo 2 of 6 didn't upload. Retry", 'button: Remove Photo 2 of 6']);
    press(r, "Photo 2 of 6 didn't upload. Retry");
    expect([onRetry.mock.calls.length, onRemove.mock.calls.length, onPick.mock.calls.length]).toEqual([1, 0, 0]);
    press(r, 'Remove Photo 2 of 6');
    expect([onRetry.mock.calls.length, onRemove.mock.calls.length, onPick.mock.calls.length]).toEqual([1, 1, 0]);
  });

  test('a failed tile without onRetry is no button and does not say Retry', () => {
    const r = render({ uri: URI, status: 'error' });
    expect(announced(r)).toEqual(["image: Photo didn't upload"]);
    expect(words(r)).toEqual(['Failed']);
    expect(r.root.findAll((n) => !!n.props.onPress)).toHaveLength(0);
  });

  test('an uploaded photo has a remove button only with onRemove', () => {
    expect(announced(render({ uri: URI, onRemove: () => {} }))).toEqual(['image: Photo', 'button: Remove Photo']);
  });

  test.each<[string, Partial<UploadProps>, string[]]>([
    ['empty', {}, ['Add photo']],
    ['failed', { uri: URI, status: 'error', onRetry: () => {}, onRemove: () => {} }, ["Photo didn't upload. Retry", 'Remove Photo']],
  ])('every button on a disabled %s tile is disabled', (_, props, labels) => {
    const pressed = jest.fn();
    const handlers = { onPick: pressed, ...(props.onRetry && { onRetry: pressed }), ...(props.onRemove && { onRemove: pressed }) };
    const r = render({ ...props, ...handlers, disabled: true });
    for (const label of labels) {
      expect(host(r, label).props.accessibilityState).toMatchObject({ disabled: true });
      press(r, label);
    }
    expect(pressed).not.toHaveBeenCalled();
  });
});
