import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { action } from 'storybook/actions';
import { Note, Sheet, Specimen } from '../../workbench/kit';
import { Chip, type ChipProps } from './Chip';

const meta = {
  title: 'C6/Chip',
  component: Chip,
  args: { label: 'Open now', onPress: action('onPress'), variant: 'toggle', selected: false, disabled: false },
  argTypes: {
    variant: { control: 'select', options: ['toggle', 'choice', 'menu', 'remove'] },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants. Press them: the story keeps the state a screen would.

function Toggles() {
  const [on, setOn] = useState(['Dog friendly']);
  return (
    <View style={styles.wrap}>
      {['Open now', 'Dog friendly', 'Takes EBT'].map((label) => (
        <Chip
          key={label}
          label={label}
          selected={on.includes(label)}
          onPress={() => setOn(on.includes(label) ? on.filter((x) => x !== label) : [...on, label])}
        />
      ))}
    </View>
  );
}
export const Toggle: Story = { name: 'Toggle (multi select)', render: () => <Toggles /> };

function Choices() {
  const [chosen, setChosen] = useState('All');
  return (
    <View style={styles.wrap}>
      {['All', 'Bread', 'Pastry', 'Pantry'].map((label) => (
        <Chip key={label} label={label} variant="choice" selected={chosen === label} onPress={() => setChosen(label)} />
      ))}
    </View>
  );
}
export const Choice: Story = { name: 'Choice (single select)', render: () => <Choices /> };

export const Menu: Story = {
  render: () => (
    <View style={styles.wrap}>
      <Chip label="Cuisines" variant="menu" onPress={action('open cuisines')} />
      <Chip label="Certifications" variant="menu" selected count={2} onPress={action('open certifications')} />
    </View>
  ),
};

const APPLIED = ['Italian', 'Certified organic', 'Open now'];
function Applied() {
  const [left, setLeft] = useState(APPLIED);
  return (
    <View style={styles.wrap}>
      {left.map((label) => (
        <Chip key={label} label={label} variant="remove" onPress={() => setLeft(left.filter((x) => x !== label))} />
      ))}
      {left.length < APPLIED.length ? <Chip label="Reset story" variant="choice" onPress={() => setLeft(APPLIED)} /> : null}
    </View>
  );
}
export const Remove: Story = { render: () => <Applied /> };

export const Count: Story = {
  render: () => (
    <View style={styles.wrap}>
      <Chip label="Bakery" count={12} onPress={() => {}} />
      <Chip label="Farm stand" count={1204} selected onPress={() => {}} />
      <Chip label="Cuisines" variant="menu" count={3} selected onPress={() => {}} />
    </View>
  ),
};

export const LeadingIcon: Story = {
  name: 'Leading icon',
  render: () => (
    <View style={styles.wrap}>
      <Chip label="Restaurant" icon="fork.knife" onPress={() => {}} />
      <Chip label="Organic" icon="leaf.fill" selected onPress={() => {}} />
      <Chip label="Open now" icon="clock" count={8} onPress={() => {}} />
    </View>
  ),
};

/** Every variant, side by side, with the props a state story passes. `remove` is always selected. */
function AllVariants({ selected, ...props }: Partial<ChipProps>) {
  const both = selected === undefined ? [false, true] : [selected];
  return (
    <Sheet>
      {(['toggle', 'choice', 'menu'] as const).map((variant) => (
        <Specimen key={variant} label={variant}>
          <View style={styles.wrap}>
            {both.map((on) => (
              <Chip
                key={String(on)}
                label={variant === 'menu' ? 'Cuisines' : variant === 'choice' ? 'Bread' : 'Open now'}
                count={variant === 'menu' && on ? 2 : undefined}
                variant={variant}
                selected={on}
                onPress={() => {}}
                {...props}
              />
            ))}
          </View>
        </Specimen>
      ))}
      {both.includes(true) ? (
        <Specimen label="remove">
          <View style={styles.wrap}>
            <Chip label="Italian" variant="remove" onPress={() => {}} {...props} />
          </View>
        </Specimen>
      ) : null}
      <Specimen label="With icon and count">
        <View style={styles.wrap}>
          {both.map((on) => (
            <Chip key={String(on)} label="Organic" icon="leaf.fill" count={8} selected={on} onPress={() => {}} {...props} />
          ))}
        </View>
      </Specimen>
    </Sheet>
  );
}

// C9 states.
export const Rest: Story = { render: () => <AllVariants selected={false} /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <AllVariants /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <AllVariants /> };
export const Selected: Story = { render: () => <AllVariants selected /> };
export const Disabled: Story = { render: () => <AllVariants disabled /> };

/**
 * A row that scrolls sideways. The 6px of vertical padding is the chip's hitSlop:
 * a touch outside a ScrollView never reaches what is in it.
 */
function Row() {
  const [openNow, setOpenNow] = useState(true);
  const [applied, setApplied] = useState(['Italian', 'Bakery']);
  return (
    <View style={styles.row}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Chip label="Open now" selected={openNow} onPress={() => setOpenNow(!openNow)} />
        <Chip label="Cuisines" variant="menu" selected count={1} onPress={action('open cuisines')} />
        <Chip label="Certifications" variant="menu" onPress={action('open certifications')} />
        <Chip label="Categories" variant="menu" selected count={1} onPress={action('open categories')} />
        {applied.map((label) => (
          <Chip key={label} label={label} variant="remove" onPress={() => setApplied(applied.filter((x) => x !== label))} />
        ))}
      </ScrollView>
      <View style={styles.note}>
        <Note>Swipe the row to reach the rest.</Note>
      </View>
    </View>
  );
}
export const ScrollingRow: Story = { name: 'Scrolling row', parameters: { padded: false }, render: () => <Row /> };

const styles = StyleSheet.create({
  // 12px between rows keeps two 44px targets from overlapping (R24.5). The side
  // padding leaves the 3px focus ring room inside the sheet's ScrollView.
  wrap: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 12, paddingHorizontal: 3 },
  row: { paddingVertical: 16, gap: 8 },
  scroll: { gap: 8, paddingHorizontal: 16, paddingVertical: 6 },
  note: { paddingHorizontal: 16 },
});
