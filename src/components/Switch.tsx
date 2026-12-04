import { Platform, Switch as RNSwitch, type SwitchProps as RNSwitchProps } from 'react-native';
import { control } from '../mobile';
import { derived, palette } from '../tokens.generated';

export type SwitchProps = Omit<RNSwitchProps, 'trackColor' | 'thumbColor' | 'ios_backgroundColor'>;

/**
 * React Native's Switch in Mise colours: the on-state is pine (R1, R8.3), the
 * off track is fleece-strong ("toggle track / inert fill"). The platform draws
 * the pressed, focus and disabled states.
 */
export function Switch(props: SwitchProps) {
  return (
    <RNSwitch
      trackColor={{ false: derived.fleeceStrong, true: control.accent }}
      thumbColor={Platform.OS === 'android' ? palette.milk : undefined}
      ios_backgroundColor={derived.fleeceStrong}
      {...props}
    />
  );
}
