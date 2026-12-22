# @51eat/mise-native

Mise, the 51Eat design language, for the React Native apps. Tokens, hand-written mobile values, the Android theme config plugin and the primitives (steps 2a and 2b of 51EAT-430): `TextInput`, `TextField`, `Button`, `Icon`, `Switch`, `EmptyState`, `SheetModal`/`sheetOptions`, `Toast`, `Notice`, `StatusPill`, `ActionSheet`, `Avatar`, `SkeletonBox`, `SectionHeader`, `useKeyboardVisible`. `<Toast />` and `<ActionSheetHost />` are mounted once at the app root.

```js
// app.json plugins
["@51eat/mise-native"]            // or ["@51eat/mise-native", { "lightStatusBar": false }]
```

```ts
import { palette, radius, height, fontSize, focus, control, hitSlop, overlayShadow, fonts } from '@51eat/mise-native';
import { Button, TextField, TextInput, Switch, Icon } from '@51eat/mise-native';
```

- `src/tokens.generated.ts`: generated from the web's `resources/js/mise/tokens.css`. Light only. The header names the web commit it was last synced from. `--check` ignores newer web commits that leave `tokens.css` unchanged.
- `src/mobile.ts`: hand-written, never touched by the sync. 44px touch targets and hitSlop, pine control colour, Android elevation, the font names the apps register with expo-font.
- `src/components/`: the primitives. Every one draws rest, pressed, focus, disabled and working where they apply, from the tokens. Fonts stay in the apps; the primitives use the registered names in `fonts`.
- `src/plugin/withAndroidTheme.ts`: sets Android's accent (cursor, selection handles, Alert buttons, Switch and checkbox tints) to pine.

Fonts and Font Awesome Pro stay in the apps; they are licensed. The package imports `react-native`, `expo-image` and `expo-symbols` (peers); the plugin is the separate `@51eat/mise-native/plugin` entry, so `expo/config-plugins` never reaches the Metro bundle.

## Install

Pin a tag: `"@51eat/mise-native": "git+https://github.com/51Eat/mise-native.git#v0.2.2"`. Use `git+https`, not the `github:` shorthand: npm writes the shorthand's lockfile `resolved` as `git+ssh://`, and npm rewrites it that way on every `npm install`, so change it back with `sed -i 's|git+ssh://git@github.com/51Eat/mise-native.git|git+https://github.com/51Eat/mise-native.git|' package-lock.json`. Nothing builds on install: `dist/` is committed and CI fails if it is stale.

## Change it

```sh
npm ci
git -C ../web fetch origin staging
scripts/sync-tokens --web ../web      # --ref <sha-or-branch>, --check
npm run build                         # then commit dist/
npm run typecheck && npm test
```

The sync stops when `tokens.css` has a token with no mapping, loses one it expects, or gains a dark block. Fix `scripts/lib/mise-tokens.js` rather than editing the generated file. `scripts/tokens.source.css` is the byte-for-byte copy of the css the tests read.
