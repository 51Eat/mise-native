import type { ReactNode } from 'react';
import { type ButtonVariant } from './Button';
export interface EmptyStateProps {
    /** An SF Symbol name, drawn as the art. Ignored when `art` is given. */
    icon?: string;
    /** The art itself, when a symbol will not do. */
    art?: ReactNode;
    /** Names what is missing: "No cards saved". Drawn in caps. */
    title: string;
    /** One sentence on why it matters. */
    subtitle?: string;
    /** The one action. `variant` defaults to 'primary'; use 'outline' where the screen already has a primary. */
    action?: {
        label: string;
        onPress: () => void;
        variant?: Extract<ButtonVariant, 'primary' | 'outline'>;
    };
}
export declare function EmptyState({ icon, art, title, subtitle, action }: EmptyStateProps): import("react").JSX.Element;
