import { Platform, StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { SymbolView, type AndroidSymbol } from 'expo-symbols';

// SF Symbols exist only on iOS, so Android draws the closest Material Symbol.
// An SF name with no entry draws nothing on Android: add it here.
// The union of business-app and app's maps (no name differed), plus
// arrow.triangle.2.circlepath from open app PR #41.
const MATERIAL: Record<string, AndroidSymbol> = {
  "arrow.down": 'arrow_downward',
  "arrow.down.app": 'system_update',
  "arrow.right": 'arrow_forward',
  "arrow.triangle.2.circlepath": 'autorenew',
  "arrow.triangle.turn.up.right.diamond.fill": 'directions',
  "arrow.turn.down.right": 'subdirectory_arrow_right',
  "arrow.up": 'arrow_upward',
  "arrow.up.circle.fill": 'arrow_circle_up',
  "arrow.up.left": 'north_west',
  "arrow.up.right": 'north_east',
  at: 'alternate_email',
  bag: 'shopping_bag',
  "bag.fill": 'shopping_bag',
  basket: 'shopping_basket',
  "basket.fill": 'shopping_basket',
  book: 'menu_book',
  bookmark: 'bookmark',
  "bubble.left.and.bubble.right": 'forum',
  "bubble.left.fill": 'chat_bubble',
  calendar: 'calendar_month',
  "calendar.badge.checkmark": 'event_available',
  camera: 'photo_camera',
  "camera.fill": 'photo_camera',
  cart: 'shopping_cart',
  "chart.bar": 'bar_chart',
  checklist: 'checklist',
  checkmark: 'check',
  "checkmark.circle.fill": 'check_circle',
  "checkmark.seal": 'verified',
  "checkmark.seal.fill": 'verified',
  "checkmark.shield": 'verified_user',
  "chevron.down": 'keyboard_arrow_down',
  "chevron.left": 'chevron_left',
  "chevron.right": 'chevron_right',
  "chevron.up.chevron.down": 'unfold_more',
  circle: 'radio_button_unchecked',
  clock: 'schedule',
  "clock.circle.fill": 'schedule',
  "clock.fill": 'schedule',
  creditcard: 'credit_card',
  "creditcard.fill": 'credit_card',
  "cube.box": 'inventory_2',
  "doc.text": 'description',
  ellipsis: 'more_horiz',
  "ellipsis.circle": 'more_horiz',
  "exclamationmark.circle.fill": 'error',
  "exclamationmark.triangle": 'warning',
  "exclamationmark.triangle.fill": 'warning',
  "eye.slash": 'visibility_off',
  folder: 'folder',
  "fork.knife": 'restaurant',
  heart: 'favorite',
  "heart.fill": 'favorite',
  "info.circle": 'info',
  key: 'key',
  "leaf.fill": 'eco',
  "line.3.horizontal": 'menu',
  "line.3.horizontal.decrease.circle": 'filter_list',
  link: 'link',
  "link.circle.fill": 'link',
  "list.bullet.clipboard": 'assignment',
  "list.bullet.rectangle": 'list_alt',
  location: 'near_me',
  "location.fill": 'near_me',
  magnifyingglass: 'search',
  map: 'map',
  "map.fill": 'map',
  mappin: 'location_on',
  "mappin.and.ellipse": 'location_on',
  "mappin.circle.fill": 'location_on',
  megaphone: 'campaign',
  menucard: 'menu_book',
  message: 'chat',
  "message.badge.waveform.fill": 'support_agent',
  minus: 'remove',
  "minus.circle": 'remove_circle',
  "pause.circle": 'pause_circle',
  pencil: 'edit',
  person: 'person',
  "person.2": 'group',
  "person.badge.clock": 'history',
  "person.crop.circle": 'account_circle',
  "person.crop.circle.badge.checkmark": 'how_to_reg',
  phone: 'call',
  "phone.circle.fill": 'call',
  "phone.fill": 'call',
  photo: 'image',
  "photo.badge.plus": 'add_photo_alternate',
  "photo.fill": 'image',
  "photo.on.rectangle": 'photo_library',
  "pin.fill": 'push_pin',
  plus: 'add',
  "plus.circle": 'add_circle',
  "plus.circle.fill": 'add_circle',
  "qrcode.viewfinder": 'qr_code_scanner',
  "questionmark.bubble": 'contact_support',
  "rectangle.portrait.and.arrow.right": 'logout',
  "safari.fill": 'language',
  shippingbox: 'inventory_2',
  "square.and.arrow.up": 'share',
  "square.grid.2x2": 'grid_view',
  "star.fill": 'star',
  storefront: 'storefront',
  "storefront.fill": 'storefront',
  tag: 'sell',
  ticket: 'confirmation_number',
  "ticket.fill": 'confirmation_number',
  trash: 'delete',
  "trash.fill": 'delete',
  "wallet.pass": 'wallet',
  "wifi.slash": 'wifi_off',
  xmark: 'close',
  "xmark.circle": 'cancel',
  "xmark.circle.fill": 'cancel',
};

/** The Material Symbol drawn on Android for an SF Symbol name, if it has one. */
export function materialSymbol(sfName: string): AndroidSymbol | undefined {
  return MATERIAL[sfName];
}

/** Every SF Symbol name that has an Android counterpart. */
export const iconNames: readonly string[] = Object.keys(MATERIAL);

export interface IconProps {
  /** An SF Symbol name, such as "plus". */
  name: string;
  style?: StyleProp<ImageStyle>;
  tintColor?: string;
  /** Point size. On iOS this draws the symbol at that size instead of fitting it to `style`. */
  size?: number;
  /** Material Symbol drawn on Android when `name` has no mapping. */
  fallback?: AndroidSymbol;
}

/** An SF Symbol on iOS; on Android, its Material Symbol counterpart, or nothing if it has none. */
export function Icon({ name, style, tintColor, size, fallback }: IconProps) {
  if (Platform.OS === 'ios') {
    if (size) return <SymbolView name={name as never} size={size} tintColor={tintColor} />;
    return <Image source={`sf:${name}`} style={style} tintColor={tintColor} />;
  }
  const md = MATERIAL[name] ?? fallback;
  const { width, height } = StyleSheet.flatten(style) ?? {};
  const px = size ?? (Math.max(Number(width) || 0, Number(height) || 0) || 24);
  return (
    // SymbolView draws the icon as a font glyph in a Text, which TalkBack would
    // read out as a stray character; the icon is decorative, like the iOS image.
    <View
      style={[style as StyleProp<any>, { alignItems: 'center', justifyContent: 'center' }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {md && <SymbolView name={{ ios: name as any, android: md, web: md }} size={px} tintColor={tintColor} />}
    </View>
  );
}
