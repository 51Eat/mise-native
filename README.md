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

- `src/tokens.generated.ts`: generated from the web's `resources/js/mise/tokens.css`. Light only. The header names the web commit.
- `src/mobile.ts`: hand-written, never touched by the sync. 44px touch targets and hitSlop, pine control colour, Android elevation, the font names the apps register with expo-font.
- `src/components/`: the primitives. Every one draws rest, pressed, focus, disabled and working where they apply, from the tokens. Fonts stay in the apps; the primitives use the registered names in `fonts`.
- `src/plugin/withAndroidTheme.ts`: sets Android's accent (cursor, selection handles, Alert buttons, Switch and checkbox tints) to pine.

Fonts and Font Awesome Pro stay in the apps; they are licensed. The package imports `react-native`, `expo-image` and `expo-symbols` (peers); the plugin is the separate `@51eat/mise-native/plugin` entry, so `expo/config-plugins` never reaches the Metro bundle.

## Text inputs

Every text input in both apps is `TextInput`, or `TextField` (`TextInput` with a label and a help or error line). Import neither from `react-native`. The standard is `inputStandard` in `src/components/TextInput.tsx`:

- **Box:** paper fill, 1px `surfaces.borderStrong` border, `radius.control` (6), at least `height.control` (40) tall, 12px sides. A multiline note is at least 96 tall.
- **Text:** Crimson Pro (`fonts.body.regular`), `fontSize.body` (16) in `ink.ink1`; placeholder `ink.ink3`; pine selection. Callers can't change these colours.
- **Focus:** a `palette.pine` border and the 3px `focus.ring` (pine at 45%) outside the box, as an `outline` on the box view. That draws on both platforms; React Native 0.83 draws no `outline` on an Android EditText, so the EditText itself carries no border, radius or outline.
- **Error** (`invalid`, or a `TextField` `error`): a `palette.tomato` border, and focused, a tomato ring at 45%.
- **Disabled** (`editable={false}`): `surfaces.tint` fill, `surfaces.border` border, `ink.ink2` text.

`style` places and sizes the box (margins, flex, width, height); it takes no text styles. Variants, for screens that need something else:

| `variant` | For | What changes |
| --- | --- | --- |
| `default` | Forms, notes (`multiline`) | Nothing. |
| `search` | Search bars | A magnifier, or a spinner while `searching`; a clear button with `onClear`; search key, no autocorrect. |
| `code` | Discount codes | Capitals; no autocorrect, spellcheck or autofill. |
| `quantity` | Quantities and counts in rows | 84px wide, right-aligned digits, a decimal pad. |
| `composer` | Message and comment boxes | Multiline, grows from 40 to 120 then scrolls; `trailing` holds a send button inside the box. |

`prefix` draws fixed text such as "https://" in the box; `inputComponent` swaps in a masked input.

## Install

Pin a tag: `"@51eat/mise-native": "git+https://github.com/51Eat/mise-native.git#v0.3.0"`. Use `git+https`, not the `github:` shorthand: npm writes the shorthand's lockfile `resolved` as `git+ssh://`, and npm rewrites it that way on every `npm install`, so change it back with `sed -i 's|git+ssh://git@github.com/51Eat/mise-native.git|git+https://github.com/51Eat/mise-native.git|' package-lock.json`. Nothing builds on install: `dist/` is committed and CI fails if it is stale.

## Change it

```sh
npm ci
git -C ../web fetch origin staging
scripts/sync-tokens --web ../web      # --ref <sha-or-branch>, --check
npm run build                         # then commit dist/
npm run typecheck && npm test
```

The sync stops when `tokens.css` has a token with no mapping, loses one it expects, or gains a dark block. Fix `scripts/lib/mise-tokens.js` rather than editing the generated file. `scripts/tokens.source.css` is the byte-for-byte copy of the css the tests read.
