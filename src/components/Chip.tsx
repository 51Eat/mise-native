// Mise filter chip (C6): a 32px pill that filters or toggles what a screen
// lists. A status or a plain tag is not a chip, and an exclusive switch of view
// is Segmented.
//
// A selected chip is tomato. That is an owner decision and an intended
// exception to R1, which otherwise keeps tomato for the one primary action.
//
// The visual height stays 32 and hitSlop grows the touch target to 44 (R24.5).
// hitSlop adds no layout space and never reaches past its parent, so give a
// horizontal ScrollView 6px of vertical padding, and rows that wrap a 12px gap.
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, hitSlop, touchTarget } from '../mobile';
import { derived, fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

/**
 * - `toggle`: one of several that can be on together. A checkbox to a screen reader.
 * - `choice`: one of a set where only one is on, such as All, Bread, Pastry. A radio button.
 * - `menu`: opens a list to pick from; draws a chevron. Selected once something is picked.
 * - `remove`: an applied filter; draws an × and is always selected. Pressing it takes the filter off.
 */
export type ChipVariant = 'toggle' | 'choice' | 'menu' | 'remove';

export interface ChipProps {
  /** Drawn in capitals whatever case it is written in. */
  label: string;
  /** The chip holds no state: the caller flips `selected`, opens its list or drops the filter. */
  onPress: () => void;
  variant?: ChipVariant;
  /** Ignored by `remove`. */
  selected?: boolean;
  /** A number after the label: how many are picked, or how many results match. 0 draws nothing. */
  count?: number;
  /**
   * Leading icon: an SF Symbol name, or a function that draws the app's own
   * glyph (a Font Awesome category icon) in the label's colour and size.
   */
  icon?: string | ((props: { color: string; size: number }) => ReactNode);
  disabled?: boolean;
  /** Replaces the spoken name, which is the label and count, or "Remove {label} filter". */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const ROLE = { toggle: 'checkbox', choice: 'radio', menu: 'button', remove: 'button' } as const;

/** R17.1: icons are 14–19px. The chevron and × are smaller marks beside the label. */
const ICON = 14;
const MARK = 10;

function colours(selected: boolean, pressed: boolean, disabled: boolean) {
  if (selected) {
    const fill = disabled ? control.disabledPrimary : pressed ? derived.tomatoHover : palette.tomato;
    return { backgroundColor: fill, borderColor: fill, content: palette.milk, count: palette.milk };
  }
  if (disabled) {
    return { backgroundColor: surfaces.paper, borderColor: surfaces.border, content: ink.ink3, count: ink.ink3 };
  }
  return {
    backgroundColor: pressed ? surfaces.tint : surfaces.paper,
    borderColor: surfaces.borderStrong,
    content: palette.stone,
    count: ink.ink2,
  };
}

export function Chip({
  label,
  onPress,
  variant = 'toggle',
  selected = false,
  count,
  icon,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ChipProps) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  const on = variant === 'remove' || selected;
  // Pressing changes only the fill, so the content reads its colours at rest.
  const c = colours(on, false, disabled);

  const spoken =
    variant === 'remove'
      ? `Remove ${label} filter`
      : !count
        ? label
        : variant === 'menu'
          ? `${label}, ${count} selected`
          : `${label}, ${count}`;

  return (
    <Pressable
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={disabled}
      hitSlop={hitSlop.controlSm}
      accessibilityRole={ROLE[variant]}
      accessibilityLabel={accessibilityLabel ?? spoken}
      accessibilityHint={accessibilityHint ?? (variant === 'menu' ? 'Opens the list' : undefined)}
      accessibilityState={{
        disabled,
        ...(variant === 'toggle' || variant === 'choice' ? { checked: selected } : null),
        // A checkbox or radio already says it is checked; only the menu button needs "selected".
        ...(variant === 'menu' ? { selected } : null),
      }}
      testID={testID}
      style={({ pressed }) => {
        const fill = colours(on, !disabled && (pressed || forced === 'pressed'), disabled);
        return [styles.chip, { backgroundColor: fill.backgroundColor, borderColor: fill.borderColor }, focused && styles.ring, style];
      }}
    >
      {typeof icon === 'string' ? (
        <Icon name={icon} style={styles.icon} tintColor={c.content} />
      ) : (
        icon?.({ color: c.content, size: ICON })
      )}
      <Text numberOfLines={1} style={[styles.label, { color: c.content }]}>
        {label}
      </Text>
      {count ? <Text style={[styles.label, styles.count, { color: c.count }]}>{count}</Text> : null}
      {variant === 'menu' ? <Icon name="chevron.down" style={styles.mark} tintColor={c.content} /> : null}
      {variant === 'remove' ? <Icon name="xmark" style={styles.mark} tintColor={c.content} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    minHeight: height.controlSm,
    // A short label such as ALL still gets a 44px-wide target.
    minWidth: touchTarget,
    maxWidth: '100%',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  icon: { width: ICON, height: ICON },
  mark: { width: MARK, height: MARK },
  label: {
    flexShrink: 1,
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    // Web's chip tracks .06em, so a long name such as CERTIFICATIONS stays short.
    letterSpacing: fontSize.label * 0.06,
    lineHeight: 16,
    textTransform: 'uppercase',
  },
  count: { flexShrink: 0, fontFamily: fonts.display.black, fontVariant: ['tabular-nums'] },
});
