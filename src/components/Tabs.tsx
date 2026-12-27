// Mise Tabs (C6): Menu / Hours / Events / Bulletins 3. Caps labels on a
// hairline; the selected tab carries a 2px tomato underline, and a count is a
// cider pill. R12.3: the row scrolls sideways when the tabs don't fit and never
// becomes a select. C9 draws no working state for a tab; R24.7: pressed (the
// hover drawing: ink-1 on a strong hairline) replaces hover.
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts } from '../mobile';
import { fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';

export interface TabItem<Id extends string = string> {
  id: Id;
  /** Drawn in capitals whatever case it is written in. */
  label: string;
  /** A pill after the label, with a comma from four digits. Leave it out for no pill. */
  count?: number;
  disabled?: boolean;
}

export interface TabsProps<Id extends string = string> {
  tabs: readonly TabItem<Id>[];
  currentId: Id;
  onSelect: (id: Id) => void;
  /**
   * The space before the first tab and after the last, inside the scrolling row,
   * so the labels line up with the screen's content while the hairline runs edge
   * to edge. Default 16. Under 9 the first tab's focus ring is clipped.
   */
  inset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const CLEAR = 'rgba(0, 0, 0, 0)';

export function Tabs<Id extends string = string>({ tabs, currentId, onSelect, inset = 16, style, testID }: TabsProps<Id>) {
  const scroll = useRef<ScrollView>(null);
  const frames = useRef(new Map<Id, { x: number; width: number }>());
  const viewport = useRef(0);
  const offset = useRef(0);
  const userScrolled = useRef(false);

  // A selected tab that is off the edge (a deep link to the last one) is
  // scrolled just into view. One already in view never moves the row.
  const reveal = (animated: boolean) => {
    const frame = frames.current.get(currentId);
    if (!frame || !viewport.current) return;
    const start = frame.x - inset;
    const end = frame.x + frame.width + inset - viewport.current;
    const x = offset.current > start ? start : offset.current < end ? end : null;
    if (x === null) return;
    offset.current = Math.max(0, x);
    scroll.current?.scrollTo({ x: offset.current, animated });
  };

  useEffect(() => {
    userScrolled.current = false;
    reveal(true);
  }, [currentId]);

  // A layout change, such as a count arriving, must not pull the row back from
  // where the user dragged it. Choosing another tab reveals again.
  const revealAfterLayout = () => {
    if (!userScrolled.current) reveal(false);
  };

  return (
    <View style={[styles.bar, style]} testID={testID}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}
        accessibilityRole="tablist"
        scrollEventThrottle={16}
        onScrollBeginDrag={() => {
          userScrolled.current = true;
        }}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.x;
        }}
        onLayout={(e) => {
          viewport.current = e.nativeEvent.layout.width;
          revealAfterLayout();
        }}
        onContentSizeChange={revealAfterLayout}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            tab={tab}
            selected={tab.id === currentId}
            onPress={() => onSelect(tab.id)}
            onLayout={(e) => {
              frames.current.set(tab.id, e.nativeEvent.layout);
              if (tab.id === currentId) revealAfterLayout();
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface TabProps {
  tab: TabItem;
  selected: boolean;
  onPress: () => void;
  onLayout: (e: LayoutChangeEvent) => void;
}

function Tab({ tab, selected, onPress, onLayout }: TabProps) {
  const [focusedNow, setFocused] = useState(false);
  const forced = useForcedState();
  const disabled = tab.disabled ?? false;
  const focused = !disabled && (focusedNow || forced === 'focus');
  const count = tab.count?.toLocaleString('en-US');
  const isPressed = (pressed: boolean) => !disabled && (pressed || forced === 'pressed');

  return (
    <Pressable
      onPress={onPress}
      onLayout={onLayout}
      disabled={disabled}
      // A short label (INFO) is under 44 wide. Half the row's gap on each side makes
      // up the target without widening the underline or moving the label off the inset.
      hitSlop={{ left: 10, right: 10 }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="tab"
      accessibilityLabel={count === undefined ? tab.label : `${tab.label}, ${count}`}
      accessibilityState={{ selected, disabled }}
      style={({ pressed }) => [
        styles.tab,
        { borderBottomColor: disabled ? CLEAR : selected ? palette.tomato : isPressed(pressed) ? surfaces.borderStrong : CLEAR },
      ]}
    >
      {({ pressed }) => (
        <View style={[styles.content, focused && styles.ring, disabled && styles.disabled]}>
          <Text style={[styles.label, { color: !disabled && (selected || focused || isPressed(pressed)) ? ink.ink1 : ink.ink3 }]}>
            {tab.label}
          </Text>
          {count === undefined ? null : (
            <View style={styles.pill}>
              <Text style={styles.count}>{count}</Text>
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

/** The count pill, as C6 draws it. */
const PILL = 18;

const styles = StyleSheet.create({
  bar: { borderBottomWidth: 1, borderBottomColor: surfaces.border },
  // A ScrollView grows by default; a tab row is only as tall as its tabs.
  scroll: { flexGrow: 0 },
  row: { gap: 20 },
  tab: {
    minHeight: height.row,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
  },
  // The focus ring goes round the label with 6px of air, while the underline stays as wide as the label.
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginHorizontal: -6,
    // iOS rounds an outline at this plus its width, so the ring's outer edge is
    // surface (10). At control (12) the 24px box drew as a capsule.
    borderRadius: radius.surface - control.focusRingWidth,
  },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  // C9's disabled tab is fainter than rest, which is already ink-3.
  disabled: { opacity: 0.5 },
  label: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.1,
    lineHeight: 16,
    textTransform: 'uppercase',
  },
  pill: {
    minWidth: PILL,
    minHeight: PILL,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.cider,
  },
  count: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.04,
    lineHeight: 14,
    fontVariant: ['tabular-nums'],
    color: palette.milk,
  },
});
