import { type StyleProp, type ViewStyle } from 'react-native';
export interface SectionHeaderProps {
    title: string;
    action?: {
        label: string;
        onPress: () => void;
    };
    style?: StyleProp<ViewStyle>;
}
export declare function SectionHeader({ title, action, style }: SectionHeaderProps): import("react").JSX.Element;
