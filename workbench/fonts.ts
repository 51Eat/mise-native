// The faces the package draws with, under the names in `fonts` (src/mobile.ts).
// Crimson Pro comes from Google Fonts. Gunterz is licensed, so it comes from
// fonts/gunterz/, which is gitignored and filled by `npm run fonts`. While it is
// empty the Gunterz names are left unregistered and the platform's face draws them.
import {
  CrimsonPro_400Regular,
  CrimsonPro_400Regular_Italic,
  CrimsonPro_600SemiBold,
  CrimsonPro_700Bold,
} from '@expo-google-fonts/crimson-pro';
import { fonts } from '../src/mobile';

const files = require.context('./fonts/gunterz', false, /\.otf$/);

// The registered name is Gunterz-BoldItalic; the file is Gunterz-Bold-Italic.otf.
const fileOf = (face: string) => `./${face.replace(/([a-z])Italic$/, '$1-Italic')}.otf`;

const gunterz = Object.fromEntries(
  Object.values(fonts.display)
    .filter((face) => files.keys().includes(fileOf(face)))
    .map((face) => [face, files(fileOf(face))]),
);

export const hasGunterz = Object.keys(gunterz).length === Object.keys(fonts.display).length;

export const fontFiles = {
  ...gunterz,
  CrimsonPro_400Regular,
  CrimsonPro_400Regular_Italic,
  CrimsonPro_600SemiBold,
  CrimsonPro_700Bold,
};
