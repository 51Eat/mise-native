import * as fs from 'node:fs';
import { iconNames, materialSymbol } from '../Icon';

// The two apps' maps as they stand on main (business-app 99835b0, app 762a30a).
// Typed from those files, not read from Icon.tsx. Every name must still resolve
// to the same Material Symbol, or an app swapping to the package loses an icon.
const BUSINESS: Record<string, string> = {
  'arrow.down.app': 'system_update', 'arrow.turn.down.right': 'subdirectory_arrow_right', at: 'alternate_email',
  basket: 'shopping_basket', book: 'menu_book', 'chart.bar': 'bar_chart', checklist: 'checklist', 'checkmark.seal': 'verified',
  'checkmark.shield': 'verified_user', 'clock.fill': 'schedule', 'cube.box': 'inventory_2', 'exclamationmark.circle.fill': 'error',
  folder: 'folder', 'line.3.horizontal': 'menu', 'list.bullet.clipboard': 'assignment', 'minus.circle': 'remove_circle',
  pencil: 'edit', 'person.badge.clock': 'history', 'person.crop.circle.badge.checkmark': 'how_to_reg', 'photo.on.rectangle': 'photo_library',
  'pin.fill': 'push_pin', 'qrcode.viewfinder': 'qr_code_scanner', 'questionmark.bubble': 'contact_support', shippingbox: 'inventory_2',
  'square.grid.2x2': 'grid_view', tag: 'sell', ticket: 'confirmation_number', 'camera.fill': 'photo_camera', 'plus.circle.fill': 'add_circle',
};
const CONSUMER: Record<string, string> = {
  'arrow.right': 'arrow_forward', 'arrow.triangle.turn.up.right.diamond.fill': 'directions', 'arrow.up.left': 'north_west',
  'arrow.up.right': 'north_east', 'bag.fill': 'shopping_bag', 'basket.fill': 'shopping_basket', bookmark: 'bookmark', camera: 'photo_camera',
  cart: 'shopping_cart', 'chevron.down': 'keyboard_arrow_down', circle: 'radio_button_unchecked', 'clock.circle.fill': 'schedule',
  'creditcard.fill': 'credit_card', 'doc.text': 'description', 'eye.slash': 'visibility_off', heart: 'favorite', 'heart.fill': 'favorite',
  'info.circle': 'info', key: 'key', 'leaf.fill': 'eco', 'link.circle.fill': 'link', 'message.badge.waveform.fill': 'support_agent',
  'wallet.pass': 'wallet', 'star.fill': 'star', 'ticket.fill': 'confirmation_number', 'trash.fill': 'delete', trash: 'delete',
};
const SHARED: Record<string, string> = {
  bag: 'shopping_bag', calendar: 'calendar_month', checkmark: 'check', 'chevron.left': 'chevron_left', 'chevron.right': 'chevron_right',
  'chevron.up.chevron.down': 'unfold_more', clock: 'schedule', creditcard: 'credit_card', ellipsis: 'more_horiz', 'fork.knife': 'restaurant',
  magnifyingglass: 'search', 'mappin.and.ellipse': 'location_on', megaphone: 'campaign', plus: 'add', xmark: 'close', 'xmark.circle.fill': 'cancel',
  'rectangle.portrait.and.arrow.right': 'logout', photo: 'image', 'person.2': 'group', 'phone.fill': 'call',
};

describe('Icon map', () => {
  test.each(Object.entries({ ...BUSINESS, ...CONSUMER, ...SHARED }))('%s → %s, as in the apps today', (sf, md) => {
    expect(materialSymbol(sf)).toBe(md);
  });

  test('includes what open app PR #41 adds', () => {
    expect(materialSymbol('arrow.triangle.2.circlepath')).toBe('autorenew');
  });

  test('an unknown SF name has no Material counterpart', () => {
    expect(materialSymbol('definitely.not.a.symbol')).toBeUndefined();
  });

  test('every value is a snake_case Material name and no SF name repeats', () => {
    expect(new Set(iconNames).size).toBe(iconNames.length);
    for (const n of iconNames) expect(materialSymbol(n)).toMatch(/^[a-z][a-z0-9_]*$/);
  });
});
