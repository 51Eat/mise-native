# @51eat/mise-native

Mise, the 51Eat design language, for the React Native apps. Tokens, hand-written mobile values, the Android theme config plugin and the primitives (steps 2a and 2b of 51EAT-430): `TextInput`, `TextField`, `Button`, `Icon`, `Switch`, `Stepper`, `EmptyState`, `SheetModal`/`sheetOptions`, `Toast`, `Notice`, `StatusPill`, `ActionSheet`, `Avatar`, `SkeletonBox`, `SectionHeader`, `useKeyboardVisible`, and `Upload` (C13's photo tile; the app keeps the image picker, permissions and the request). `<Toast />` and `<ActionSheetHost />` are mounted once at the app root.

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

## Text inputs

Every text input in both apps is `TextInput`, or `TextField` (`TextInput` with a label and a help or error line). Import neither from `react-native`. The standard is `inputStandard` in `src/components/TextInput.tsx`:

- **Box:** paper fill, 1px `surfaces.borderStrong` border (web's fields use `surfaces.borderControl`; the apps follow in a later release), `radius.control` (12), at least `height.control` (40) tall, 12px sides. A multiline note is at least 96 tall.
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

Pin a tag: `"@51eat/mise-native": "git+https://github.com/51Eat/mise-native.git#v0.4.0"`. Use `git+https`, not the `github:` shorthand: npm writes the shorthand's lockfile `resolved` as `git+ssh://`, and npm rewrites it that way on every `npm install`, so change it back with `sed -i 's|git+ssh://git@github.com/51Eat/mise-native.git|git+https://github.com/51Eat/mise-native.git|' package-lock.json`. Nothing builds on install: `dist/` is committed and CI fails if it is stale.

## Change it

```sh
npm ci
git -C ../web fetch origin staging
scripts/sync-tokens --web ../web      # --ref <sha-or-branch>, --check
npm run build                         # then commit dist/
npm run typecheck && npm test
```

The sync stops when `tokens.css` has a token with no mapping, loses one it expects, or gains a dark block. Fix `scripts/lib/mise-tokens.js` rather than editing the generated file. `scripts/tokens.source.css` is the byte-for-byte copy of the css the tests read.

## Workbench

`workbench/` is a small Expo app that runs Storybook 11 for React Native in Expo Go, so it runs on any iOS or Android simulator without a custom build. It bundles the components from `src/`, so an edit shows on the simulator at once: no `npm run build`, no tag. It is not part of the package: `files` publishes only `dist/` and `app.plugin.js`, and story files are left out of `dist/` and the root typecheck.

```sh
cd workbench
npm ci
npm run fonts        # Gunterz, from the private 51Eat/app repo (needs gh access), or: npm run fonts -- --from ../../app
npm start            # then press i or a; or open exp://127.0.0.1:8081 in Expo Go
npm run typecheck    # the stories and the host
```

Gunterz is licensed and this repo is public, so the font files are never committed: `npm run fonts` copies them into `workbench/fonts/gunterz/`, which is gitignored. Restart Metro after it. Without them the workbench still runs, draws display text in the platform's face and says so above each story.

To open a story from the shell, for example to take screenshots, use `npm run story -- <story-id>` while the workbench is open on a simulator; `npm run story -- --list` lists the IDs. Picks travel through Metro, so they also reach a device that connects through a tunnel.

Screenshots are iOS only for now: open a story with `npm run story`, then `xcrun simctl io booted screenshot <file>.png`. **Android screenshots aren't set up yet.** Orbs can't run an Android emulator, and Expo's cloud simulators aren't enabled on the five-one-eat account. Expo's own tunnel (`--tunnel`) refuses a robot `EXPO_TOKEN`. A Cloudflare quick tunnel serves the manifest and bundle without an Expo account (checked over HTTPS; not yet opened on a device):

```sh
cloudflared tunnel --url http://localhost:8081       # prints https://<name>.trycloudflare.com
EXPO_PACKAGER_PROXY_URL=https://<name>.trycloudflare.com npm start
# then open exps://<name>.trycloudflare.com in Expo Go
```

## Adding a component

- **Stories sit beside the component**: `src/components/Tag.stories.tsx` for `src/components/Tag.tsx`. The workbench picks up every `src/**/*.stories.tsx`.
- **The title is the Mise ID and the part's name**, the same string web will use: `C6/Button`, `C6/Field`, `C7/Sheet`. Parts without an ID go under `Unnumbered/`, such as `Unnumbered/Avatar`.
- **One story per variant**, named with Mise's variant names, and **one per C9 state the part has**: Rest, Pressed, Focus, Selected, Disabled, Working.
- **Pressed and Focus are forced** with `parameters: { forceState: 'pressed' }` or `'focus'`, because a screenshot can't hold a finger down and a touch screen has no keyboard focus. A component draws them by reading `useForcedState()` from `src/lib/forcedState.ts`, which the package does not export, so apps always get `null`:

```tsx
const forced = useForcedState();
const focused = focusedNow || forced === 'focus';
// and where it picks its pressed look: pressed || forced === 'pressed'
```

`workbench/kit.tsx` has `Sheet`, `Specimen` and `Note` for stories that show several specimens at once, as the Rest and state stories do.
