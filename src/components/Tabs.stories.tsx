import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { Sheet, Specimen } from '../../workbench/kit';
import { Tabs, type TabItem } from './Tabs';

const LABELS: TabItem[] = [
  { id: 'menu', label: 'Menu' },
  { id: 'hours', label: 'Hours' },
  { id: 'events', label: 'Events' },
  { id: 'bulletins', label: 'Bulletins' },
];
const WITH_COUNT = LABELS.map((t) => (t.id === 'bulletins' ? { ...t, count: 3 } : t));
const SCROLLING: TabItem[] = [
  { id: 'info', label: 'Info' },
  { id: 'shop', label: 'Shop' },
  { id: 'events', label: 'Events', count: 12 },
  { id: 'updates', label: 'Updates' },
  { id: 'photos', label: 'Photos' },
  { id: 'menu', label: 'Menu' },
  { id: 'hours', label: 'Hours' },
  { id: 'bulletins', label: 'Bulletins', count: 1284 },
];

/** Tabs that hold their own selection, run to the screen's edges as on a real screen. */
function Live({ tabs, initial = tabs[0].id }: { tabs: TabItem[]; initial?: string }) {
  const [currentId, setCurrentId] = useState(initial);
  return (
    <Tabs
      tabs={tabs}
      currentId={currentId}
      onSelect={(id) => {
        action('onSelect')(id);
        setCurrentId(id);
      }}
      style={{ marginHorizontal: -16 }}
    />
  );
}

const meta = {
  title: 'C6/Tabs',
  component: Tabs,
  args: { tabs: WITH_COUNT, currentId: 'menu', onSelect: action('onSelect') },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every variant, with the named tabs disabled. */
function AllVariants({ disabled = [] }: { disabled?: string[] }) {
  const off = (tabs: TabItem[]) => tabs.map((t) => ({ ...t, disabled: disabled.includes(t.id) }));
  return (
    <Sheet>
      <Specimen label="Labels">
        <Live tabs={off(LABELS)} />
      </Specimen>
      <Specimen label="With count">
        <Live tabs={off(WITH_COUNT)} />
      </Specimen>
      <Specimen label="Scrolling">
        <Live tabs={off(SCROLLING)} />
      </Specimen>
    </Sheet>
  );
}

// Variants.
export const Labels: Story = { render: () => <Live tabs={LABELS} /> };
export const WithCount: Story = { name: 'With count', render: () => <Live tabs={WITH_COUNT} /> };
/** More tabs than fit. The row scrolls; a selected tab off the edge is brought into view. */
export const Scrolling: Story = {
  render: () => (
    <Sheet>
      <Specimen label="First selected">
        <Live tabs={SCROLLING} />
      </Specimen>
      <Specimen label="Last selected, scrolled to it">
        <Live tabs={SCROLLING} initial="bulletins" />
      </Specimen>
    </Sheet>
  ),
};

// C9 states. C9 draws no working state for a tab.
export const Rest: Story = { render: () => <AllVariants /> };
export const Pressed: Story = { parameters: { forceState: 'pressed' }, render: () => <AllVariants /> };
export const Focus: Story = { parameters: { forceState: 'focus' }, render: () => <AllVariants /> };
export const Selected: Story = {
  render: () => (
    <Sheet>
      {WITH_COUNT.map((t) => (
        <Specimen key={t.id} label={`${t.label} selected`}>
          <Live tabs={WITH_COUNT} initial={t.id} />
        </Specimen>
      ))}
    </Sheet>
  ),
};
export const Disabled: Story = { render: () => <AllVariants disabled={['events', 'bulletins']} /> };
