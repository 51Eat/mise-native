"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tag = Tag;
const jsx_runtime_1 = require("react/jsx-runtime");
// Mise tag (C6): a quiet label for what something is, such as "Certified
// organic" or "Bakery". Status (open, closed, draft) is StatusPill's. A tag has
// no dot, no fill and no press. Web's mise/ui/Tag.vue is the other half.
const react_native_1 = require("react-native");
const mobile_1 = require("../mobile");
const tokens_generated_1 = require("../tokens.generated");
const TEXT_COLOR = {
    attribute: tokens_generated_1.palette.olive,
    category: tokens_generated_1.palette.cider,
};
function Tag({ label, tone = 'attribute', style }) {
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.tag, style], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: TEXT_COLOR[tone] }], children: label }) }));
}
const styles = react_native_1.StyleSheet.create({
    tag: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: tokens_generated_1.surfaces.borderStrong,
        borderRadius: tokens_generated_1.radius.pill,
    },
    label: { fontFamily: mobile_1.fonts.body.regular, fontSize: tokens_generated_1.fontSize.meta, lineHeight: 18 },
});
