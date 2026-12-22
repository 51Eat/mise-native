"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Segmented = Segmented;
const jsx_runtime_1 = require("react/jsx-runtime");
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
const react_1 = require("react");
const react_native_1 = require("react-native");
const forcedState_1 = require("../lib/forcedState");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
/** The track's hairline plus its 3px inset. */
const INSET = 4;
/** R3.6: a segment sits concentric inside its track, so its corner is the track's less the inset between them. */
const SEGMENT_RADIUS = tokens_generated_1.radius.surface - INSET;
function Segmented({ options, value, onChange, disabled = false, fullWidth = false, style, testID, }) {
    const [focusedId, setFocusedId] = (0, react_1.useState)(null);
    const forced = (0, forcedState_1.useForcedState)();
    // Four counted views only fit a phone with next to no padding.
    const tight = options.length > 3;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.root, { alignSelf: fullWidth ? 'stretch' : 'flex-start' }, disabled && styles.disabled, style], testID: testID, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { pointerEvents: "none", style: styles.track }), options.map((option) => {
                const selected = option.id === value;
                const count = option.count?.toLocaleString('en-US');
                return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => {
                        if (!selected)
                            onChange(option.id);
                    }, disabled: disabled, onFocus: () => setFocusedId(option.id), onBlur: () => setFocusedId((id) => (id === option.id ? null : id)), accessibilityRole: "button", accessibilityLabel: count === undefined ? option.label : `${option.label}, ${count}`, accessibilityState: { selected, disabled }, style: [styles.target, fullWidth && styles.grow], children: ({ pressed }) => {
                        const held = !selected && !disabled && (pressed || forced === 'pressed');
                        return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                styles.segment,
                                tight && styles.segmentTight,
                                selected && styles.selected,
                                held && styles.pressed,
                                (focusedId === option.id || forced === 'focus') && styles.ring,
                            ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.label, (selected || held) && styles.labelOn], children: option.label }), count === undefined ? null : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.pill, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.count, children: count }) }))] }));
                    } }, option.id));
            })] }));
}
const styles = react_native_1.StyleSheet.create({
    root: { flexDirection: 'row', gap: 3, paddingHorizontal: INSET },
    track: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: (mobile_1.touchTarget - tokens_generated_1.height.control) / 2,
        bottom: (mobile_1.touchTarget - tokens_generated_1.height.control) / 2,
        borderRadius: tokens_generated_1.radius.surface,
        borderWidth: 1,
        borderColor: tokens_generated_1.surfaces.border,
        backgroundColor: tokens_generated_1.surfaces.tint,
    },
    disabled: { opacity: 0.5 },
    target: { flexShrink: 1, minWidth: mobile_1.touchTarget, minHeight: mobile_1.touchTarget, justifyContent: 'center' },
    grow: { flexGrow: 1 },
    segment: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: tokens_generated_1.height.controlSm,
        // What the web draws on a phone.
        paddingHorizontal: 10,
        borderRadius: SEGMENT_RADIUS,
    },
    segmentTight: { paddingHorizontal: 3 },
    selected: { backgroundColor: tokens_generated_1.surfaces.paper },
    pressed: { backgroundColor: tokens_generated_1.surfaces.border },
    ring: {
        outlineWidth: mobile_1.control.focusRingWidth,
        outlineColor: mobile_1.control.focusRingColor,
        outlineStyle: 'solid',
        outlineOffset: 0,
    },
    label: {
        flexShrink: 1,
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.06,
        lineHeight: 16,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink3,
    },
    labelOn: { color: tokens_generated_1.ink.ink1 },
    pill: {
        marginLeft: 4,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        borderRadius: tokens_generated_1.radius.pill,
        backgroundColor: tokens_generated_1.palette.cider,
        alignItems: 'center',
        justifyContent: 'center',
    },
    count: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.label,
        lineHeight: 14,
        fontVariant: ['tabular-nums'],
        color: tokens_generated_1.palette.milk,
    },
});
