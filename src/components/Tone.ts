import { palette } from '../tokens.generated';

/**
 * What a notice or a pill says, by the one meaning each palette colour has (R1):
 * error = tomato, attention = cider (draft, pending, closing soon),
 * confirmation = pine (live, saved, approved), explanation = olive,
 * inert = fleece (a dot only; fleece is never a text colour).
 */
export type Tone = 'error' | 'attention' | 'confirmation' | 'explanation' | 'inert';

export const toneColor: Record<Tone, string> = {
  error: palette.tomato,
  attention: palette.cider,
  confirmation: palette.pine,
  explanation: palette.olive,
  inert: palette.fleece,
};
