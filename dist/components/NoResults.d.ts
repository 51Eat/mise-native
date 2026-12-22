import { type StyleProp, type ViewStyle } from 'react-native';
import type { EmptyStateProps } from './EmptyState';
/** EmptyState's action, which here can also be Working while the wider search loads. */
export type NoResultsAction = NonNullable<EmptyStateProps['action']> & {
    working?: boolean;
    /** Shown instead of `label` while working: WIDEN TO 25 MI → WIDENING. */
    workingLabel?: string;
};
export interface NoResultsProps {
    /** Names the search or filter that found nothing: "Nothing open in Valatie right now". Drawn in caps. */
    title: string;
    /** One sentence on what the way out would find: "Widen to 25 miles and there are eleven." */
    message?: string;
    /** The way out: drop the filter, widen the distance, clear the search. `variant` defaults to 'primary'. */
    action: NoResultsAction;
    /** A second way out, drawn as an outline button. */
    secondaryAction?: Omit<NoResultsAction, 'variant'>;
    style?: StyleProp<ViewStyle>;
}
export declare function NoResults({ title, message, action, secondaryAction, style }: NoResultsProps): import("react").JSX.Element;
