import { type ComponentType, type ReactNode } from 'react';
import { TextInput as RNTextInput, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
/**
 * The one input standard (Mise §5 Field, R3.2, R3.3, R8.2, R8.3), for every text input in both apps.
 * TextInput's styles are built from these values; anything that is not a React Native TextInput
 * (Stripe's CardField) reads them here.
 */
export declare const inputStandard: {
    /** R3.3: a control is 40 tall. A minimum, so larger system text still fits. */
    readonly minHeight: 40;
    /** A multiline note's minimum height, about four lines. */
    readonly multilineMinHeight: 96;
    /** A composer grows from one line to this, then scrolls. */
    readonly composerMaxHeight: 120;
    readonly paddingHorizontal: 12;
    readonly borderWidth: 1;
    /** R3.2: control radius. */
    readonly borderRadius: 12;
    readonly borderColor: "#a18556";
    readonly backgroundColor: "#ffffff";
    readonly fontFamily: "CrimsonPro_400Regular";
    readonly fontSize: 16;
    readonly color: "#49423d";
    /** R8.2: ink-3 is for meta only, which a placeholder is. */
    readonly placeholderColor: "rgba(73, 66, 61, 0.48)";
    readonly selectionColor: "#4a6843";
    /** R8.3: pine border and the 3px pine ring at 45%, outside the box. */
    readonly focus: {
        readonly borderColor: "#4a6843";
        readonly ringWidth: 3;
        readonly ringColor: "rgba(74, 104, 67, 0.45)";
    };
    /** Error wins over focus: the border stays tomato and the ring is tomato at the same 45%. */
    readonly error: {
        readonly borderColor: "#b84328";
        readonly ringColor: string;
    };
    readonly disabled: {
        readonly backgroundColor: "#f3ede3";
        readonly borderColor: "#e7ded0";
        readonly color: "rgba(73, 66, 61, 0.76)";
    };
};
/**
 * - `default`: a form field, or a note when `multiline`.
 * - `search`: a magnifier (a spinner while `searching`) at the start and, with `onClear`, a clear button
 *   while there is text. Search keyboard, no autocorrect.
 * - `code`: a code typed exactly, such as a discount code. Capitals, no autocorrect or autofill.
 * - `quantity`: a narrow number box, right-aligned so the digits of a column of rows line up.
 * - `composer`: a message or comment box beside a send button. Grows from one line to
 *   `inputStandard.composerMaxHeight`, then scrolls.
 */
export type TextInputVariant = 'default' | 'search' | 'code' | 'quantity' | 'composer';
export interface MiseTextInputProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'selectionColor'> {
    variant?: TextInputVariant;
    /** The field has an error: tomato border, and the ring is tomato when focused. */
    invalid?: boolean;
    /** Fixed text at the start of the box, such as "https://". Not part of `value`. */
    prefix?: string;
    /** `search` only: a spinner replaces the magnifier while results load. */
    searching?: boolean;
    /** `search` only: shows a clear button while `value` is not empty, and is called when it is pressed. */
    onClear?: () => void;
    /** Drawn at the end of the box, inside the border, such as a composer's send button. */
    trailing?: ReactNode;
    /** Draws this instead of React Native's TextInput, such as a masked input. It must take TextInput's props and ref. */
    inputComponent?: ComponentType<any>;
    /**
     * The box: where it sits and how big it is (margins, flex, width, height). The look is the
     * standard's, so there are no text styles here. The box is the outermost view on both platforms.
     */
    style?: StyleProp<ViewStyle>;
}
/**
 * Mise's text input: a bordered box (paper, 1px border-control, radius.control, at least 40 tall, 12px
 * sides) with React Native's TextInput inside it in the body face. Focus draws a pine border and the
 * 3px pine ring at 45%; an error draws a tomato border and, focused, a tomato ring; a field that
 * isn't `editable` is tinted. TextField adds a label and the help or error line.
 *
 * The ring is an `outline` on the box, which is a View. React Native 0.83 draws `outline*` on a View
 * on both platforms but not on an Android EditText, so the EditText itself gets no border, radius or
 * outline. Those keys on an EditText also made Android swap its background drawable at focus and
 * shift the text. The box has the same style keys in every state and only their values change.
 *
 * `style` goes on the box, the outermost view on both platforms, so `flex`, `flexBasis`, `width` and
 * margins place it in its parent the same way on iOS and Android. The input fills the box along the
 * box's row, and stretches to the box's height, never past it: a `flexBasis` in a row parent sets
 * the width and leaves the height alone (51EAT-464).
 */
export declare const TextInput: import("react").ForwardRefExoticComponent<MiseTextInputProps & import("react").RefAttributes<RNTextInput>>;
