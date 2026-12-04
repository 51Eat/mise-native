# @51eat/mise-native

Mise, the 51Eat design language, for the React Native apps. Step 1 of 51EAT-430: generated tokens, hand-written mobile values and the Android theme config plugin. No components yet.

```js
// app.json plugins
["@51eat/mise-native"]            // or ["@51eat/mise-native", { "lightStatusBar": false }]
```

```ts
import { palette, radius, height, fontSize, focus, control, hitSlop, overlayShadow, fonts } from '@51eat/mise-native';
```

- `src/tokens.generated.ts`: generated from the web's `resources/js/mise/tokens.css`. Light only. The header names the web commit.
- `src/mobile.ts`: hand-written, never touched by the sync. 44px touch targets and hitSlop, pine control colour, Android elevation, the font names the apps register with expo-font.
- `src/plugin/withAndroidTheme.ts`: sets Android's accent (cursor, selection handles, Alert buttons, Switch and checkbox tints) to pine.

Fonts and Font Awesome Pro stay in the apps; they are licensed.

## Install

Pin a tag: `"@51eat/mise-native": "github:51Eat/mise-native#v0.1.0"`. Nothing builds on install: `dist/` is committed and CI fails if it is stale.

## Change it

```sh
npm ci
git -C ../web fetch origin staging
scripts/sync-tokens --web ../web      # --ref <sha-or-branch>, --check
npm run build                         # then commit dist/
npm run typecheck && npm test
```

The sync stops when `tokens.css` has a token with no mapping, loses one it expects, or gains a dark block. Fix `scripts/lib/mise-tokens.js` rather than editing the generated file. `scripts/tokens.source.css` is the byte-for-byte copy of the css the tests read.
