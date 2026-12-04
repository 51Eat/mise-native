import { type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
export interface SkeletonBoxProps {
    width: DimensionValue;
    height: number;
    /** Default radius.surface. */
    borderRadius?: number;
    style?: StyleProp<ViewStyle>;
}
export declare const SKELETON_OPACITY: {
    readonly low: 0.4;
    readonly high: 0.9;
};
export declare function SkeletonBox({ width, height, borderRadius, style }: SkeletonBoxProps): import("react").JSX.Element;
