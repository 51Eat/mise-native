import { forwardRef, useState, type ComponentType, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, hitSlopTo44 } from '../mobile';
import { focus, fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

/**
 * The one input standard (Mise §5 Field, R3.2, R3.3, R8.2, R8.3), for every text input in both apps.
 * TextInput's styles are built from these values; anything that is not a React Native TextInput
 * (Stripe's CardField) reads them here.
 */
export const inputStandard = {
  /** R3.3: a control is 40 tall. A minimum, so larger system text still fits. */
  minHeight: height.control,
  /** A multiline note's minimum height, about four lines. */
  multilineMinHeight: 96,
  /** A composer grows from one line to this, then scrolls. */
  composerMaxHeight: 120,
  paddingHorizontal: 12,
  borderWidth: 1,
  /** R3.2: control radius. */
  borderRadius: radius.control,
  borderColor: surfaces.borderControl,
  backgroundColor: surfaces.paper,
  fontFamily: fonts.body.regular,
  fontSize: fontSize.body,
  color: ink.ink1,
  /** R8.2: ink-3 is for meta only, which a placeholder is. */
  placeholderColor: ink.ink3,
  selectionColor: control.accent,
  /** R8.3: pine border and the 3px pine ring at 45%, outside the box. */
  focus: { borderColor: palette.pine, ringWidth: control.focusRingWidth, ringColor: focus.ring },
  /** Error wins over focus: the border stays tomato and the ring is tomato at the same 45%. */
  error: { borderColor: palette.tomato, ringColor: control.focusRingErrorColor },
  disabled: { backgroundColor: surfaces.tint, borderColor: surfaces.border, color: ink.ink2 },
} as const;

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

const variantProps: Record<TextInputVariant, Partial<TextInputProps>> = {
  default: {},
  search: { returnKeyType: 'search', autoCorrect: false, accessibilityRole: 'search' },
  code: { autoCapitalize: 'characters', autoCorrect: false, spellCheck: false, autoComplete: 'off' },
  quantity: { keyboardType: 'decimal-pad', selectTextOnFocus: true },
  composer: { multiline: true },
};

const clearHitSlop = hitSlopTo44({ height: 16, width: 16 });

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
export const TextInput = forwardRef<RNTextInput, MiseTextInputProps>(function TextInput(
  {
    variant = 'default',
    invalid = false,
    prefix,
    searching = false,
    onClear,
    trailing,
    inputComponent,
    style,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const [focusedNow, setFocused] = useState(false);
  // The workbench forces focus for a screenshot; apps always get null.
  const forced = useForcedState();
  const focused = focusedNow || forced === 'focus';
  const Input: ComponentType<any> = inputComponent ?? RNTextInput;
  // A prop passed as undefined (a wrapper forwarding an unset prop) keeps the variant's default.
  const merged: TextInputProps = { ...variantProps[variant] };
  for (const [key, value] of Object.entries(props)) if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  const multiline = !!merged.multiline;
  const disabled = merged.editable === false;
  const search = variant === 'search';

  return (
    <View
      style={[
        styles.box,
        multiline && styles.boxMultiline,
        variant === 'composer' && styles.boxComposer,
        variant === 'quantity' && styles.boxQuantity,
        disabled && styles.boxDisabled,
        invalid && styles.boxInvalid,
        focused && styles.boxFocused,
        focused && !invalid && styles.boxFocusedPine,
        style,
      ]}
    >
      {search ? (
        searching ? (
          <ActivityIndicator size="small" color={inputStandard.placeholderColor} style={[styles.adornment, styles.leading]} />
        ) : (
          <Icon name="magnifyingglass" style={[styles.adornment, styles.leading]} tintColor={inputStandard.placeholderColor} />
        )
      ) : null}
      {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
      <Input
        ref={ref}
        {...merged}
        placeholderTextColor={inputStandard.placeholderColor}
        selectionColor={inputStandard.selectionColor}
        onFocus={(e: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          variant === 'composer' && styles.inputComposer,
          variant === 'quantity' && styles.inputQuantity,
          disabled && styles.inputDisabled,
        ]}
      />
      {search && onClear && merged.value ? (
        <Pressable onPress={onClear} hitSlop={clearHitSlop} accessibilityRole="button" accessibilityLabel="Clear search" style={styles.clear}>
          <Icon name="xmark.circle.fill" style={styles.adornment} tintColor={inputStandard.placeholderColor} />
        </Pressable>
      ) : null}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
});

const s = inputStandard;

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: s.minHeight,
    paddingHorizontal: s.paddingHorizontal,
    backgroundColor: s.backgroundColor,
    borderWidth: s.borderWidth,
    borderColor: s.borderColor,
    borderRadius: s.borderRadius,
    // Every ring key is present in every state and only the width changes on focus, 0 to 3.
    outlineWidth: 0,
    outlineColor: s.focus.ringColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  boxMultiline: { minHeight: s.multilineMinHeight, alignItems: 'flex-start' },
  // A composer grows from one line, and a send button inside it stays at the bottom.
  boxComposer: { minHeight: s.minHeight, alignItems: 'flex-end' },
  boxQuantity: { width: 84 },
  boxDisabled: { backgroundColor: s.disabled.backgroundColor, borderColor: s.disabled.borderColor },
  boxInvalid: { borderColor: s.error.borderColor, outlineColor: s.error.ringColor },
  boxFocused: { outlineWidth: s.focus.ringWidth },
  boxFocusedPine: { borderColor: s.focus.borderColor },
  adornment: { width: 16, height: 16, flexShrink: 0, alignSelf: 'center' },
  leading: { marginRight: 8 },
  clear: { marginLeft: 8, alignSelf: 'center' },
  // One line tall, so a send button is centred on the last line of a composer.
  trailing: { marginLeft: 8, minHeight: s.minHeight - 2 * s.borderWidth, justifyContent: 'center' },
  prefix: { fontFamily: s.fontFamily, fontSize: s.fontSize, color: ink.ink2, marginRight: 2, alignSelf: 'center' },
  input: {
    flex: 1,
    // Fills the box's height, so a tap anywhere in the 40px focuses it, but never more than the box.
    alignSelf: 'stretch',
    minWidth: 0,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: s.fontFamily,
    fontSize: s.fontSize,
    color: s.color,
    textAlignVertical: 'center',
  },
  inputMultiline: { paddingVertical: 10, textAlignVertical: 'top' },
  inputComposer: { paddingVertical: 8, maxHeight: s.composerMaxHeight - 2 * s.borderWidth },
  inputQuantity: { textAlign: 'right' },
  inputDisabled: { color: s.disabled.color },
});
