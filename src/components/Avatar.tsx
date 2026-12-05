// A person's or business's picture. Without a picture it draws the initials on
// a tint of a palette colour (Mise: "initials-on-category-tint"), or, with no
// name either, a symbol.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { fonts, withAlpha } from '../mobile';
import { ink, palette, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

export interface AvatarProps {
  uri?: string | null;
  /** Drawn as initials when there is no picture. */
  name?: string | null;
  /** The palette colour whose 20% tint sits behind the initials, normally the category's. Default 'fleece'. */
  tint?: keyof typeof palette;
  /** Diameter, or side. Default 46. */
  size?: number;
  /** 'circle' for people, 'square' (radius.surface) for a business logo. Default 'circle'. */
  shape?: 'circle' | 'square';
  /** Drawn when there is neither a picture nor a name. */
  fallbackIcon?: string;
  style?: StyleProp<ViewStyle>;
}

/** The first letter of the first two words, capitalised: "Troy Farm Stand" → "TF". */
export function initialsOf(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0].toUpperCase())
    .join('');
}

/** Initials are 38% of the box, the icon 44%, as the apps' avatars drew them. */
const INITIALS_RATIO = 0.38;
const ICON_RATIO = 0.44;
export const AVATAR_TINT = 0.2;

export function Avatar({ uri, name, tint = 'fleece', size = 46, shape = 'circle', fallbackIcon = 'storefront.fill', style }: AvatarProps) {
  const corner = shape === 'circle' ? size / 2 : radius.surface;
  const initials = initialsOf(name);
  const hasTint = !uri && !!initials;

  return (
    <View
      accessible={!!name}
      accessibilityLabel={name ?? undefined}
      accessibilityRole={name ? 'image' : undefined}
      style={[
        styles.box,
        { width: size, height: size, borderRadius: corner },
        hasTint && { backgroundColor: withAlpha(palette[tint], AVATAR_TINT) },
        style,
      ]}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: corner }} contentFit="cover" />
      ) : initials ? (
        <Text style={[styles.initials, { fontSize: Math.round(size * INITIALS_RATIO) }]}>{initials}</Text>
      ) : (
        <Icon name={fallbackIcon} style={{ width: Math.round(size * ICON_RATIO), height: Math.round(size * ICON_RATIO) }} tintColor={palette.fleece} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: surfaces.page, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initials: { fontFamily: fonts.display.bold, color: ink.ink1 },
});
