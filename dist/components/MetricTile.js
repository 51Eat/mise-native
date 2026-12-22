"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricTile = MetricTile;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise Metric tile (C6), the dashboard atom: a caps label, a Gunterz Black
// value, and a line under it, either a delta with its comparison period or a
// plain hint. Numbers follow C8 / R7.6: a comma at four digits, always tabular.
// A rise is pine; flat and down are grey, never red (R1.3).
//
// It reports and is not pressed, so its only C9 states are Rest and Working
// (loading): the label stays and skeleton bars stand in for the numbers (R19.4).
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const Icon_1 = require("./Icon");
const SkeletonBox_1 = require("./SkeletonBox");
// Icons, not ↑ → ↓: Crimson Pro has no arrow glyphs.
const ARROW = { up: 'arrow.up', flat: 'arrow.right', down: 'arrow.down' };
const SPOKEN = { up: 'up', flat: 'no change,', down: 'down' };
/** A delta to one decimal, with its direction. The direction follows what is shown, so 0.04 is flat, not "↑ 0%". */
function readDelta(delta) {
    const size = Math.round(Math.abs(delta) * 10) / 10;
    const direction = size === 0 ? 'flat' : delta > 0 ? 'up' : 'down';
    return { direction, percent: `${size.toLocaleString('en-US')}%` };
}
function MetricTile({ label, value, delta, comparison, hint, working = false, style, testID }) {
    const shown = typeof value === 'number' ? value.toLocaleString('en-US') : value;
    // A percent change against zero is NaN or ±Infinity: nothing to compare.
    const change = delta === undefined || !Number.isFinite(delta) ? null : readDelta(delta);
    const spoken = working
        ? [label, 'loading']
        : [label, shown, change ? `${SPOKEN[change.direction]} ${change.percent} ${comparison}` : hint];
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { accessible: true, accessibilityLabel: spoken.filter(Boolean).join(', '), accessibilityState: { busy: working }, style: [styles.tile, style], testID: testID, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.label, children: label }), working ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.valueRow, styles.bar], children: (0, jsx_runtime_1.jsx)(SkeletonBox_1.SkeletonBox, { width: "55%", height: tokens_generated_1.fontSize.metric - 6, borderRadius: tokens_generated_1.radius.control }) }), comparison || hint ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.lineRow, styles.bar], children: (0, jsx_runtime_1.jsx)(SkeletonBox_1.SkeletonBox, { width: "80%", height: tokens_generated_1.fontSize.meta - 4, borderRadius: tokens_generated_1.radius.control }) })) : null] })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, adjustsFontSizeToFit: true, style: [styles.value, styles.valueRow], children: shown }), change ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.lineRow, styles.delta], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.arrow, children: (0, jsx_runtime_1.jsx)(Icon_1.Icon, { name: ARROW[change.direction], size: tokens_generated_1.fontSize.meta, tintColor: change.direction === 'up' ? tokens_generated_1.palette.pine : tokens_generated_1.ink.ink3 }) }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.line, styles.deltaText], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: change.direction === 'up' && styles.up, children: change.percent }), ` ${comparison}`] })] })) : hint ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.line, styles.lineRow], children: hint })) : null] }))] }));
}
const styles = react_native_1.StyleSheet.create({
    // A canvas card: hairline border, no resting shadow (R3.4).
    tile: {
        backgroundColor: tokens_generated_1.surfaces.paper,
        borderColor: tokens_generated_1.surfaces.border,
        borderWidth: 1,
        borderRadius: tokens_generated_1.radius.card,
        padding: 16,
    },
    label: {
        fontFamily: mobile_1.fonts.display.bold,
        fontSize: tokens_generated_1.fontSize.label,
        letterSpacing: tokens_generated_1.fontSize.label * 0.12,
        lineHeight: 16,
        textTransform: 'uppercase',
        color: tokens_generated_1.ink.ink2,
    },
    value: {
        fontFamily: mobile_1.fonts.display.black,
        fontSize: tokens_generated_1.fontSize.metric,
        fontVariant: ['tabular-nums'],
        color: tokens_generated_1.ink.ink1,
    },
    line: {
        fontFamily: mobile_1.fonts.body.regular,
        fontSize: tokens_generated_1.fontSize.meta,
        fontVariant: ['tabular-nums'],
        color: tokens_generated_1.ink.ink3,
    },
    up: { color: tokens_generated_1.palette.pine },
    // The rows are shared with the Working bars, so a tile keeps its height when its numbers arrive.
    // Gunterz's ascender and descender add up to 1.5em. In a shorter line iOS trims the top,
    // and a 30px digit needs 37.
    valueRow: { marginTop: 8, height: 40, lineHeight: 40 },
    lineRow: { marginTop: 4, minHeight: 20, lineHeight: 20 },
    bar: { justifyContent: 'center' },
    delta: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
    // As tall as the text's first line, so the arrow stays beside it when the period wraps.
    arrow: { height: 20, justifyContent: 'center' },
    deltaText: { flexShrink: 1, lineHeight: 20 },
});
