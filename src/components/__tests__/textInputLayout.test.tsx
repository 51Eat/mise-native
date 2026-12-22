// Lays out what TextInput renders with Yoga, React Native's layout engine, so these tests check
// sizes, which react-test-renderer alone can't. 51EAT-464: on Android, 0.2.2 put a `flexBasis` on a
// wrapper and gave the input `flex: 1`, which in a wrapping row parent stretched the input's height
// (business-app#46's opening-hours Name field).
import { act, create, type ReactTestRendererJSON } from 'react-test-renderer';
import { Platform, StyleSheet, View } from 'react-native';
import { TextInput } from '../TextInput';

// yoga-layout is ESM only; jest compiles it to CommonJS (jest.config.js), so the test requires it.
type YogaModule = typeof import('yoga-layout/load', { with: { 'resolution-mode': 'import' } });
type Node = ReturnType<Awaited<ReturnType<YogaModule['loadYoga']>>['Node']['create']>;
let yoga: Awaited<ReturnType<YogaModule['loadYoga']>>;
let Y: YogaModule;
beforeAll(async () => {
  Y = require('yoga-layout/load') as YogaModule;
  yoga = await Y.loadYoga();
});

/** One line of text in the input: Crimson Pro 16 is about 22 tall. */
const LINE = 22;
/** How many lines of text the input holds; a test that types more sets it. */
let lines = 1;
afterEach(() => {
  lines = 1;
});


/** Copies the layout keys these tests use from a flattened style onto a Yoga node. Colours and fonts don't lay anything out. */
function applyStyle(node: Node, style: Record<string, any>) {
  const { Align, Edge, FlexDirection, Gutter, Justify, Wrap } = Y;
  const align = { 'flex-start': Align.FlexStart, 'flex-end': Align.FlexEnd, center: Align.Center, stretch: Align.Stretch } as const;
  const edges: Record<string, number> = { '': Edge.All, Horizontal: Edge.Horizontal, Vertical: Edge.Vertical, Top: Edge.Top, Bottom: Edge.Bottom, Left: Edge.Left, Right: Edge.Right };
  for (const [key, value] of Object.entries(style)) {
    if (value === undefined) continue;
    const box = /^(padding|margin)(.*)$/.exec(key);
    if (box) {
      if (box[1] === 'padding') node.setPadding(edges[box[2]], value);
      else node.setMargin(edges[box[2]], value);
      continue;
    }
    switch (key) {
      case 'flexDirection': node.setFlexDirection(value === 'row' ? FlexDirection.Row : FlexDirection.Column); break;
      case 'flexWrap': node.setFlexWrap(value === 'wrap' ? Wrap.Wrap : Wrap.NoWrap); break;
      case 'alignItems': node.setAlignItems(align[value as keyof typeof align]); break;
      case 'alignSelf': node.setAlignSelf(align[value as keyof typeof align]); break;
      case 'justifyContent': node.setJustifyContent(value === 'center' ? Justify.Center : Justify.FlexStart); break;
      case 'flex': node.setFlex(value); break;
      case 'flexGrow': node.setFlexGrow(value); break;
      case 'flexShrink': node.setFlexShrink(value); break;
      case 'flexBasis': node.setFlexBasis(value); break;
      case 'gap': node.setGap(Gutter.All, value); break;
      case 'borderWidth': node.setBorder(Edge.All, value); break;
      case 'width': node.setWidth(value); break;
      case 'height': node.setHeight(value); break;
      case 'minWidth': node.setMinWidth(value); break;
      case 'minHeight': node.setMinHeight(value); break;
      case 'maxHeight': node.setMaxHeight(value); break;
    }
  }
}

type Laid = { type: string; testID?: string; node: Node; children: Laid[] };

/** Builds a Yoga tree from the renderer's host tree. A TextInput measures as one line of text. */
function build(json: ReactTestRendererJSON): Laid {
  const config = yoga.Config.create();
  // React Native keeps Yoga's legacy behaviour (all errata) unless a view opts into strict layout.
  config.setErrata(Y.Errata.All);
  const walk = (el: ReactTestRendererJSON): Laid => {
    const node = yoga.Node.create(config);
    applyStyle(node, (StyleSheet.flatten(el.props.style) ?? {}) as Record<string, any>);
    if (el.type === 'TextInput') node.setMeasureFunc(() => ({ width: 120, height: lines * LINE }));
    const children = (el.children ?? []).filter((c): c is ReactTestRendererJSON => typeof c !== 'string').map(walk);
    children.forEach((child, i) => node.insertChild(child.node, i));
    return { type: el.type, testID: el.props.testID, node, children };
  };
  return walk(json);
}

function layout(el: React.ReactElement) {
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(el);
  });
  const root = build(r.toJSON() as ReactTestRendererJSON);
  root.node.calculateLayout(undefined, undefined, Y.Direction.LTR);
  const find = (pred: (l: Laid) => boolean, l: Laid = root): Laid | undefined => (pred(l) ? l : l.children.map((c) => find(pred, c)).find(Boolean));
  const size = (pred: (l: Laid) => boolean) => {
    const found = find(pred)!;
    return { width: found.node.getComputedWidth(), height: found.node.getComputedHeight() };
  };
  return {
    input: size((l) => l.type === 'TextInput'),
    /** The input's box: its parent. */
    box: size((l) => l.children.some((c) => c.type === 'TextInput')),
  };
}

const onBoth = (run: () => void) => {
  for (const os of ['ios', 'android'] as const) {
    const spy = jest.replaceProperty(Platform, 'OS', os);
    try {
      run();
    } finally {
      spy.restore();
    }
  }
};

test('51EAT-464: a flexBasis in a wrapping row parent sets the width and leaves the input one control tall', () => {
  onBoth(() => {
    const sizes = layout(
      // The opening-hours day card: a column holding the wrapping row of a slot's fields.
      <View style={{ width: 320 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 10 }}>
          <TextInput placeholder="Name, such as Lunch" style={{ flexBasis: '100%' }} />
          <View style={{ width: 110, height: 58 }} />
          <View style={{ width: 110, height: 58 }} />
          <View style={{ width: 22, height: 22 }} />
        </View>
      </View>,
    );
    expect(sizes.box).toEqual({ width: 320, height: 40 });
    expect(sizes.input.height).toBe(38);
  });
});

test('flex: 1 in a row beside a button keeps the 40px control', () => {
  onBoth(() => {
    const sizes = layout(
      <View style={{ width: 320, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput style={{ flex: 1 }} />
        <View style={{ width: 80, height: 32 }} />
      </View>,
    );
    expect(sizes.box).toEqual({ width: 232, height: 40 });
  });
});

test('a multiline note with flex: 1 fills its column, and the input fills the note', () => {
  onBoth(() => {
    const sizes = layout(
      <View style={{ width: 320, height: 300 }}>
        <TextInput multiline style={{ flex: 1 }} />
      </View>,
    );
    expect(sizes.box).toEqual({ width: 320, height: 300 });
    expect(sizes.input.height).toBe(298);
  });
});

test('a composer is one control tall with one line of text', () => {
  onBoth(() => {
    const sizes = layout(
      <View style={{ width: 320, flexDirection: 'row', alignItems: 'flex-end' }}>
        <TextInput variant="composer" style={{ flex: 1 }} />
      </View>,
    );
    expect(sizes.box.height).toBe(40);
  });
});

test('a composer grows with its text, one line at a time, and stops at 120', () => {
  onBoth(() => {
    const heights = [1, 3, 6].map((n) => {
      lines = n;
      return layout(
        <View style={{ width: 320, flexDirection: 'row', alignItems: 'flex-end' }}>
          <TextInput variant="composer" style={{ flex: 1 }} />
        </View>,
      ).box.height;
    });
    // 22 a line, 8 padding top and bottom, a 1px border: 40, 84, then capped at 120.
    expect(heights).toEqual([40, 84, 120]);
  });
});
