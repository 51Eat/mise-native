import { type StyleProp, type ViewStyle } from 'react-native';
/** An attribute is drawn in olive, a category in cider (R1: "tag text" and "category tag"). */
export type TagTone = 'attribute' | 'category';
export interface TagProps {
    label: string;
    tone?: TagTone;
    style?: StyleProp<ViewStyle>;
}
export declare function Tag({ label, tone, style }: TagProps): import("react").JSX.Element;
