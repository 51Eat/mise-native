"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tabs = Tabs;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Tabs (C6): Menu / Hours / Events / Bulletins 3. Caps labels on a
// hairline; the selected tab carries a 2px tomato underline, and a count is a
// cider pill. R12.3: the row scrolls sideways when the tabs don't fit and never
// becomes a select. C9 draws no working state for a tab; R24.7: pressed (the
// hover drawing: ink-1 on a strong hairline) replaces hover.
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const CLEAR = 'rgba(0, 0, 0, 0)';
function Tabs({ tabs, currentId, onSelect, inset = 16, style, testID }) {
    const scroll = (0, react_1.useRef)(null);
    const frames = (0, react_1.useRef)(new Map());
    const viewport = (0, react_1.useRef)(0);
    const offset = (0, react_1.useRef)(0);
    const userScrolled = (0, react_1.useRef)(false);
    // A selected tab that is off the edge (a deep link to the last one) is
    // scrolled just into view. One already in view never moves the row.
    const reveal = (animated) => {
        const frame = frames.current.get(currentId);
        if (!frame || !viewport.current)
            return;
        const start = frame.x - inset;
        const end = frame.x + frame.width + inset - viewport.current;
        const x = offset.current > start ? start : offset.current < end ? end : null;
        if (x === null)
            return;
        offset.current = Math.max(0, x);
        scroll.current?.scrollTo({ x: offset.current, animated });
    };
    (0, react_1.useEffect)(() => {
        userScrolled.current = false;
        reveal(true);
    }, [currentId]);
    // A layout change, such as a count arriving, must not pull the row back from
    // where the user dragged it. Choosing another tab reveals again.
    const revealAfterLayout = () => {
        if (!userScrolled.current)
            reveal(false);
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.bar, style], testID: testID, children: (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { ref: scroll, horizontal: true, showsHorizontalScrollIndicator: false, style: styles.scroll, contentContainerStyle: [styles.row, { paddingHorizontal: inset }], accessibilityRole: "tablist", scrollEventThrottle: 16, onScrollBeginDrag: () => {
                userScrolled.current = true;
            }, onScroll: (e) => {
                offset.current = e.nativeEvent.contentOffset.x;
            }, onLayout: (e) => {
                viewport.current = e.nativeEvent.layout.width;
                revealAfterLayout();
            }, onContentSizeChange: revealAfterLayout, children: tabs.map((tab) => ((0, jsx_runtime_1.jsx)(Tab, { tab: tab, selected: tab.id === currentId, onPress: () => onSelect(tab.id), onLayout: (e) => {
                    frames.current.set(tab.id, e.nativeEvent.layout);
                    if (tab.id === currentId)
                        revealAfterLayout();
                } }, tab.id))) }) }));
}
function Tab({ tab, selected, onPress, onLayout }) {
    const [focusedNow, setFocused] = (0, react_1.useState)(false);
    const forced = (0, forcedState_1.useForcedState)();
    const disabled = tab.disabled ?? false;
    const focused = !disabled && (focusedNow || forced === 'focus');
    const count = tab.count?.toLocaleString('en-US');
    const isPressed = (pressed) => !disabled && (pressed || forced === 'pressed');
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onPress, onLayout: onLayout, disabled: disabled, 
        // A short label (INFO) is under 44 wide. Half the row's gap on each side makes
        // up the target without widening the underline or moving the label off the inset.
        hitSlop: { left: 10, right: 10 }, onFocus: () => setFocused(true), onBlur: () => setFocused(false), accessibilityRole: "tab", accessibilityLabel: count === undefined ? tab.label : `${tab.label}, ${count}`, accessibilityState: { selected, disabled }, style: ({ pressed }) => [
            styles.tab,
            { borderBottomColor: disabled ? CLEAR : selected ? tokens_generated_1.palette.tomato : isPressed(pressed) ? tokens_generated_1.surfaces.borderStrong : CLEAR },
        ], children: ({ pressed }) => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.content, focused && styles.ring, disabled && styles.disabled], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: !disabled && (selected || focused || isPressed(pressed)) ? tokens_generated_1.ink.ink1 : tokens_generated_1.ink.ink3 }], children: tab.label }), count === undefined ? null : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.pill, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.count, children: count }) }))] })) }));
}
/** The count pill, as C6 draws it. */
const PILL = 18;
const styles = react_native_1.StyleSheet.create({
    bar: { borderBottomWidth: 1, borderBottomColor: tokens_generated_1.surfaces.border },
    // A ScrollView grows by default; a tab row is only as tall as its tabs.
    scroll: { flexGrow: 0 },
    row: { gap: 20 },
    tab: {
        minHeight: tokens_generated_1.height.row,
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
        borderRadius: tokens_generated_1.radius.surface - mobile_1.control.focusRingWidth,
    },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    // C9's disabled tab is fainter than rest, which is already ink-3.
    disabled: { opacity: 0.5 },
    label: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.1,
        lineHeight: 16,
        textTransform: 'uppercase',
    },
    pill: {
        minWidth: PILL,
        minHeight: PILL,
        paddingHorizontal: 6,
        borderRadius: tokens_generated_1.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens_generated_1.palette.cider,
    },
    count: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.04,
        lineHeight: 14,
        fontVariant: ['tabular-nums'],
        color: tokens_generated_1.palette.milk,
    },
});
