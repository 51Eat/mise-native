// Mise segmented control (C6, "Tabs & segmented"): one exclusive choice among a
// few views of the same thing, such as GRID / LIST / MAP. A row of views with
// their own content is the tabs' job, and narrowing a list is the filter chip's.
//
// It draws what the web's mise/ui/Segmented.vue draws: a tint track with a
// hairline (radius.surface), a paper segment concentric inside it and no shadow,
// because Mise has no token for one at rest. Segments are 32px in a 40px track;
// each Pressable is 44px tall, since hitSlop can't reach outside the track.
//
// C9 has no working state here, as for Tab: the view changes at once.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, touchTarget } from '../mobile';
import { fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';

export interface SegmentedOption<T extends string = string> {
  id: T;
  /** A short word. Drawn in capitals whatever case it is written in. */
  label: string;
  /** Drawn in a cider pill after the label, 0 included. Leave it out for no pill. */
  count?: number;
}

export interface SegmentedProps<T extends string = string> {
  /** Two to four. Past that, use the platform's picker. */
  options: SegmentedOption<T>[];
  /** The `id` of the view being shown. */
  value: T;
  /** Called with another option's `id`; pressing the current one does nothing. */
  onChange: (id: T) => void;
  /** Last resort (R19.2): the whole control fades and ignores presses. */
  disabled?: boolean;
  /** Stretch to the parent's width, sharing the spare room. Default false: as wide as its labels. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** The track's hairline plus its 3px inset. */
const INSET = 4;

/** R3.6: a segment sits concentric inside its track, so its corner is the track's less the inset between them. */
const SEGMENT_RADIUS = radius.surface - INSET;

export function Segmented<T extends string = string>({
  options,
  value,
  onChange,
  disabled = false,
  fullWidth = false,
  style,
  testID,
}: SegmentedProps<T>) {
  const [focusedId, setFocusedId] = useState<T | null>(null);
  const forced = useForcedState();
  // Four counted views only fit a phone with next to no padding.
  const tight = options.length > 3;

  return (
    <View style={[styles.root, { alignSelf: fullWidth ? 'stretch' : 'flex-start' }, disabled && styles.disabled, style]} testID={testID}>
      <View pointerEvents="none" style={styles.track} />
      {options.map((option) => {
        const selected = option.id === value;
        const count = option.count?.toLocaleString('en-US');
        return (
          <Pressable
            key={option.id}
            onPress={() => {
              if (!selected) onChange(option.id);
            }}
            disabled={disabled}
            onFocus={() => setFocusedId(option.id)}
            onBlur={() => setFocusedId((id) => (id === option.id ? null : id))}
            accessibilityRole="button"
            accessibilityLabel={count === undefined ? option.label : `${option.label}, ${count}`}
            accessibilityState={{ selected, disabled }}
            style={[styles.target, fullWidth && styles.grow]}
          >
            {({ pressed }) => {
              const held = !selected && !disabled && (pressed || forced === 'pressed');
              return (
                <View
                  style={[
                    styles.segment,
                    tight && styles.segmentTight,
                    selected && styles.selected,
                    held && styles.pressed,
                    (focusedId === option.id || forced === 'focus') && styles.ring,
                  ]}
                >
                  <Text numberOfLines={1} style={[styles.label, (selected || held) && styles.labelOn]}>
                    {option.label}
                  </Text>
                  {count === undefined ? null : (
                    <View style={styles.pill}>
                      <Text style={styles.count}>{count}</Text>
                    </View>
                  )}
                </View>
              );
            }}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', gap: 3, paddingHorizontal: INSET },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (touchTarget - height.control) / 2,
    bottom: (touchTarget - height.control) / 2,
    borderRadius: radius.surface,
    borderWidth: 1,
    borderColor: surfaces.border,
    backgroundColor: surfaces.tint,
  },
  disabled: { opacity: 0.5 },
  target: { flexShrink: 1, minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
  grow: { flexGrow: 1 },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: height.controlSm,
    // What the web draws on a phone.
    paddingHorizontal: 10,
    borderRadius: SEGMENT_RADIUS,
  },
  segmentTight: { paddingHorizontal: 3 },
  selected: { backgroundColor: surfaces.paper },
  pressed: { backgroundColor: surfaces.border },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.06,
    lineHeight: 16,
    textTransform: 'uppercase',
    color: ink.ink3,
  },
  labelOn: { color: ink.ink1 },
  pill: {
    marginLeft: 4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: palette.cider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.label,
    lineHeight: 14,
    fontVariant: ['tabular-nums'],
    color: palette.milk,
  },
});
