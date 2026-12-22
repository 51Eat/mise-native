// Mise Upload (C13): a photo slot and its upload, "one cover, the rest a roll".
// The tile draws the slot and its states; the image picker, permissions and the
// request stay in the app, which passes what to show. A phone has no drag and
// drop, so the spec's drop zone is the empty tile, pressed to pick.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useForcedState } from '../lib/forcedState';
import { control, fonts, touchTarget, withAlpha } from '../mobile';
import { fontSize, height, ink, palette, radius, surfaces } from '../tokens.generated';
import { Icon } from './Icon';

export type UploadVariant = 'cover' | 'roll';
export type UploadStatus = 'empty' | 'uploading' | 'uploaded' | 'error';

export interface UploadProps {
  /** 'cover' is the 170×112 first photo, marked COVER; 'roll' is every 112×112 one after it. Default 'roll'. */
  variant?: UploadVariant;
  /** Default 'uploaded' with a `uri`, 'empty' without. */
  status?: UploadStatus;
  /** The picture: the picked file while it uploads or after it fails, the stored one once uploaded. */
  uri?: string | null;
  /** 0 to 1 while uploading. Leave out when the request reports none: the tile then draws no bar. */
  progress?: number;
  /** The empty tile was pressed: open the picker. */
  onPick: () => void;
  /** The failed tile was pressed: send the same file again. Without it the failed tile is not a button. */
  onRetry?: () => void;
  /** Draws the remove button on an uploaded or failed photo. */
  onRemove?: () => void;
  disabled?: boolean;
  /** The empty tile's words. Default ADD COVER or ADD PHOTO. */
  label?: string;
  /** A line under the empty tile's words, such as "JPG or PNG, up to 8 MB". */
  hint?: string;
  /** Names the photo to a screen reader, such as "Photo 2 of 6". Default "Cover photo" or "Photo". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** C13's tile sizes. */
const UPLOAD_SIZE = {
  cover: { width: 170, height: 112 },
  roll: { width: 112, height: 112 },
} as const;

const PROGRESS_HEIGHT = 4;

export function Upload({
  variant = 'roll',
  status: statusProp,
  uri,
  progress,
  onPick,
  onRetry,
  onRemove,
  disabled = false,
  label,
  hint,
  accessibilityLabel,
  style,
  testID,
}: UploadProps) {
  const [focusedOn, setFocused] = useState<'tile' | 'remove' | null>(null);
  const forced = useForcedState();
  const status = statusProp ?? (uri ? 'uploaded' : 'empty');
  const cover = variant === 'cover';
  const name = accessibilityLabel ?? (cover ? 'Cover photo' : 'Photo');
  const words = label ?? (cover ? 'Add cover' : 'Add photo');
  const percent = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const removable = !!onRemove && (status === 'uploaded' || status === 'error');

  const picture = uri ? (
    <Image source={{ uri }} style={[styles.fill, disabled && styles.faded]} contentFit="cover" />
  ) : null;
  const coverMark =
    cover && uri ? (
      <View style={styles.coverMark}>
        <Text style={styles.coverText}>Cover</Text>
      </View>
    ) : null;

  const failed = (pressed: boolean) => (
    <>
      <View style={styles.clip}>
        {picture}
        <View style={[styles.fill, { backgroundColor: withAlpha(pressed ? surfaces.tint : surfaces.paper, 0.86) }]} />
      </View>
      <Icon name="exclamationmark.triangle" style={styles.icon} tintColor={disabled ? ink.ink3 : palette.tomato} />
      <Text numberOfLines={1} style={[styles.words, disabled && styles.wordsDisabled]}>
        {onRetry ? 'Retry' : 'Failed'}
      </Text>
      {coverMark}
    </>
  );

  const pressable = (look: (pressed: boolean) => StyleProp<ViewStyle>) => ({
    disabled,
    onFocus: () => setFocused('tile'),
    onBlur: () => setFocused(null),
    accessibilityRole: 'button' as const,
    accessibilityState: { disabled },
    style: ({ pressed }: { pressed: boolean }) => [
      styles.tile,
      look(!disabled && (pressed || forced === 'pressed')),
      !disabled && (focusedOn === 'tile' || forced === 'focus') && styles.ring,
    ],
  });

  return (
    <View style={[UPLOAD_SIZE[variant], style]} testID={testID}>
      {status === 'empty' ? (
        <Pressable
          {...pressable((pressed) => [styles.empty, pressed && styles.emptyPressed, disabled && styles.emptyDisabled])}
          onPress={onPick}
          accessibilityLabel={accessibilityLabel ? `${words}, ${accessibilityLabel}` : words}
          accessibilityHint={hint}
        >
          <Icon name="photo.badge.plus" style={styles.icon} tintColor={ink.ink3} />
          <Text numberOfLines={1} style={[styles.words, disabled && styles.wordsDisabled]}>
            {words}
          </Text>
          {hint ? (
            <Text numberOfLines={2} style={styles.hint}>
              {hint}
            </Text>
          ) : null}
        </Pressable>
      ) : status === 'error' ? (
        onRetry ? (
          <Pressable
            {...pressable(() => [styles.error, disabled && styles.emptyDisabled])}
            onPress={onRetry}
            accessibilityLabel={`${name} didn't upload. Retry`}
          >
            {({ pressed }) => failed(!disabled && (pressed || forced === 'pressed'))}
          </Pressable>
        ) : (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`${name} didn't upload`}
            accessibilityState={{ disabled }}
            style={[styles.tile, styles.error, disabled && styles.emptyDisabled]}
          >
            {failed(false)}
          </View>
        )
      ) : (
        <View
          accessible
          accessibilityRole={status === 'uploading' ? 'progressbar' : 'image'}
          accessibilityLabel={status === 'uploading' ? `Uploading ${name}` : name}
          accessibilityState={{ disabled, busy: status === 'uploading' }}
          accessibilityValue={status === 'uploading' && percent !== undefined ? { min: 0, max: 100, now: percent } : undefined}
          style={[styles.tile, styles.filled]}
        >
          <View style={styles.clip}>
            {picture}
            {status === 'uploading' && percent !== undefined ? (
              <View style={styles.track}>
                <View testID="upload-progress" style={[styles.bar, { width: `${percent}%` }]} />
              </View>
            ) : null}
          </View>
          {status === 'uploading' ? (
            <View style={styles.working}>
              <Text numberOfLines={1} style={[styles.words, styles.workingWords]}>
                Uploading
              </Text>
            </View>
          ) : null}
          {coverMark}
        </View>
      )}

      {removable ? (
        <Pressable
          onPress={onRemove}
          disabled={disabled}
          onFocus={() => setFocused('remove')}
          onBlur={() => setFocused(null)}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${name}`}
          accessibilityState={{ disabled }}
          style={styles.removeTarget}
        >
          {({ pressed }) => (
            <View
              style={[
                styles.removeDot,
                !disabled && (pressed || forced === 'pressed') && styles.removePressed,
                disabled && styles.removeDisabled,
                !disabled && (focusedOn === 'remove' || forced === 'focus') && styles.ring,
              ]}
            >
              <Icon name="xmark" style={styles.removeIcon} tintColor={disabled ? ink.ink3 : palette.milk} />
            </View>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '100%',
    height: '100%',
    borderRadius: radius.surface,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  empty: { borderStyle: 'dashed', borderColor: surfaces.borderStrong, backgroundColor: surfaces.paper },
  emptyPressed: { borderColor: ink.ink3, backgroundColor: surfaces.tint },
  emptyDisabled: { borderColor: surfaces.border, backgroundColor: surfaces.tint },
  error: { borderColor: palette.tomato },
  filled: { borderColor: surfaces.border, backgroundColor: surfaces.tint },
  // The picture is clipped here, not on the tile, so the tile's focus ring is never cut.
  // Its radius is off the scale on purpose: it is the inner curve of the tile's 1px border.
  clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: radius.surface - 1, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  faded: { opacity: 0.5 },
  ring: {
    outlineWidth: control.focusRingWidth,
    outlineColor: control.focusRingColor,
    outlineStyle: 'solid',
    outlineOffset: 0,
  },
  icon: { width: 20, height: 20 },
  words: {
    fontFamily: fonts.display.bold,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    lineHeight: 16,
    textTransform: 'uppercase',
    textAlign: 'center',
    color: ink.ink1,
  },
  wordsDisabled: { color: ink.ink3 },
  hint: { fontFamily: fonts.body.regular, fontSize: fontSize.meta, lineHeight: 16, textAlign: 'center', color: ink.ink3 },
  // UPLOADING is 91pt of Gunterz at the label's .12em, over the square tile's room. At .06em
  // (as Chip tracks) with 4pt sides it is 85pt in 94.
  workingWords: { letterSpacing: fontSize.label * 0.06 },
  working: { paddingHorizontal: 4, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: surfaces.paper },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: PROGRESS_HEIGHT, backgroundColor: surfaces.paper },
  bar: { height: PROGRESS_HEIGHT, backgroundColor: palette.pine },
  coverMark: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: palette.stone,
  },
  coverText: {
    fontFamily: fonts.display.black,
    fontSize: fontSize.label,
    letterSpacing: fontSize.label * 0.12,
    lineHeight: 16,
    textTransform: 'uppercase',
    color: palette.milk,
  },
  // A 44px target inside the tile's corner: hitSlop can't reach past the parent on Android.
  removeTarget: { position: 'absolute', top: 0, right: 0, width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  removeDot: {
    width: height.controlSm,
    height: height.controlSm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.stone,
  },
  removePressed: { opacity: 0.85 },
  removeDisabled: { backgroundColor: palette.fleece },
  removeIcon: { width: 12, height: 12 },
});
