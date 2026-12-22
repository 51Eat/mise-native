// SF Symbols on iOS; on Android the Material Symbol each name maps to. An icon
// has no C9 states, so the stories are its sizes and every mapped name.
import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, Text, View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { fonts } from '../mobile';
import { ink, palette } from '../tokens.generated';
import { Icon, iconNames, materialSymbol } from './Icon';

const meta = {
  title: 'Unnumbered/Icon',
  component: Icon,
  args: { name: 'storefront.fill', size: 32, tintColor: palette.stone },
  argTypes: {
    name: { control: 'select', options: [...iconNames] },
    tintColor: { control: 'color' },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SymbolStory: Story = { name: 'Symbol' };
export const Sizes: Story = {
  render: () => (
    <Sheet>
      {[16, 20, 24, 32, 44].map((size) => (
        <Specimen key={size} label={`${size}pt`}>
          <View style={styles.row}>
            {['storefront.fill', 'heart', 'cart', 'mappin', 'xmark'].map((name) => (
              <Icon key={name} name={name} size={size} tintColor={palette.stone} />
            ))}
          </View>
        </Specimen>
      ))}
    </Sheet>
  ),
};

/** Every SF Symbol name with an Android counterpart, in pages that fit a phone screen. */
const PAGE = 40;
const pages = Array.from({ length: Math.ceil(iconNames.length / PAGE) }, (_, i) => iconNames.slice(i * PAGE, (i + 1) * PAGE));

function Names({ names }: { names: readonly string[] }) {
  return (
    <View style={styles.grid}>
      {names.map((name) => (
        <View key={name} style={styles.cell}>
          <Icon name={name} style={styles.icon} tintColor={palette.stone} />
          <Text numberOfLines={2} style={styles.name}>
            {name}
            {'\n'}
            {materialSymbol(name)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export const AllNames1: Story = { name: `All names 1 of ${pages.length}`, render: () => <Names names={pages[0]} /> };
export const AllNames2: Story = { name: `All names 2 of ${pages.length}`, render: () => <Names names={pages[1]} /> };
export const AllNames3: Story = { name: `All names 3 of ${pages.length}`, render: () => <Names names={pages[2] ?? []} /> };

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  cell: { width: '25%', alignItems: 'center', gap: 2 },
  icon: { width: 24, height: 24 },
  name: { fontFamily: fonts.body.regular, fontSize: 9, lineHeight: 11, textAlign: 'center', color: ink.ink2 },
});
