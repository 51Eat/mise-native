// C12 Skeleton: SkeletonBox. It is itself the loading state, so it has no C9
// states of its own. It pulses unless the system asks for reduced motion.
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Sheet, Specimen } from '../../workbench/kit';
import { radius } from '../tokens.generated';
import { SkeletonBox } from './SkeletonBox';

const meta = {
  title: 'C12/Skeleton',
  component: SkeletonBox,
  args: { width: '100%', height: 16 },
} satisfies Meta<typeof SkeletonBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = { args: { width: '70%', height: 16 } };
export const Block: Story = { args: { width: '100%', height: 160 } };
export const Circle: Story = { args: { width: 46, height: 46, borderRadius: radius.pill } };
/** A listing row, built from bars, as the apps draw one while it loads. */
export const Row: Story = {
  render: () => (
    <Sheet>
      <Specimen label="Listing rows">
        <View style={{ gap: 16 }}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <SkeletonBox width={64} height={64} />
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonBox width="80%" height={16} />
                <SkeletonBox width="50%" height={12} />
              </View>
            </View>
          ))}
        </View>
      </Specimen>
    </Sheet>
  ),
};
