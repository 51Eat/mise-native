// The expected values below are typed by hand from resources/js/mise/tokens.css
// (and DESIGN-RULES.md for the pixel rules), not produced by scripts/lib. A
// second, deliberately naive reader of the css checks that this table and the
// css still agree, so a token that is added, dropped or changed upstream fails
// here until someone looks at it.
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import * as os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import * as mise from '../index';
import { generate } from '../../scripts/lib/mise-tokens';

const css = fs.readFileSync(path.join(__dirname, '../../scripts/tokens.source.css'), 'utf8');

/** token name in tokens.css (without --mise-), path in the exports, expected value */
const EXPECTED: [string, string, string | number][] = [
  ['tomato', 'palette.tomato', '#b84328'],
  ['pine', 'palette.pine', '#4a6843'],
  ['cider', 'palette.cider', '#c97334'],
  ['olive', 'palette.olive', '#7c5e3c'],
  ['fleece', 'palette.fleece', '#d2bfa2'],
  ['stone', 'palette.stone', '#49423d'],
  ['milk', 'palette.milk', '#f9f6f1'],
  ['tomato-hover', 'derived.tomatoHover', '#a63a20'],
  ['tomato-on-dark', 'derived.tomatoOnDark', '#e9a08c'],
  ['fleece-strong', 'derived.fleeceStrong', '#c3ae8d'],
  ['shell', 'surfaces.shell', '#ede7dd'],
  ['page', 'surfaces.page', '#f9f6f1'], // var(--mise-milk)
  ['paper', 'surfaces.paper', '#ffffff'],
  ['tint', 'surfaces.tint', '#f3ede3'],
  ['border', 'surfaces.border', '#e7ded0'],
  ['border-strong', 'surfaces.borderStrong', '#d8cbb6'],
  ['border-control', 'surfaces.borderControl', '#a18556'],
  ['ink-1', 'ink.ink1', '#49423d'], // var(--mise-stone)
  ['ink-2', 'ink.ink2', 'rgba(73, 66, 61, 0.76)'],
  ['ink-3', 'ink.ink3', 'rgba(73, 66, 61, 0.48)'],
  ['ink-invert', 'ink.inkInvert', '#f9f6f1'], // var(--mise-milk)
  ['ring', 'focus.ring', 'rgba(74, 104, 67, 0.45)'],
  ['radius-control', 'radius.control', 12],
  ['radius-surface', 'radius.surface', 10],
  ['radius-card', 'radius.card', 14],
  ['radius-dialog', 'radius.dialog', 20],
  ['radius-pill', 'radius.pill', 999],
  ['h-control', 'height.control', 40],
  ['h-control-sm', 'height.controlSm', 32],
  ['h-row', 'height.row', 44],
  ['h-row-dense', 'height.rowDense', 36],
  ['h-bar', 'height.bar', 60],
  ['text-page-title', 'fontSize.pageTitle', 26],
  ['text-feature-title', 'fontSize.featureTitle', 22],
  ['text-card-title', 'fontSize.cardTitle', 15],
  ['text-label', 'fontSize.label', 11],
  ['text-metric', 'fontSize.metric', 30],
  ['text-body', 'fontSize.body', 16],
  ['text-meta', 'fontSize.meta', 14],
  ['duration-hover', 'duration.hover', 100],
  ['duration-card', 'duration.card', 140],
  ['duration-overlay', 'duration.overlay', 200],
  ['duration-dialog', 'duration.dialog', 280],
  ['font-display', 'webFontFamily.display', 'Gunterz'],
  ['font-body', 'webFontFamily.body', 'Crimson Pro'],
  ['font-accent', 'webFontFamily.accent', 'Instrument Serif'],
];

/** Shadows have several numbers each; spelled out as the css writes them. */
const SHADOWS: [string, string, { offsetX: number; offsetY: number; blur: number; spread: number; color: string }][] = [
  ['shadow-overlay', 'overlay', { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: 'rgba(35, 29, 25, 0.18)' }],
  ['shadow-card-hover', 'cardHover', { offsetX: 0, offsetY: 4, blur: 14, spread: 0, color: 'rgba(0, 0, 0, 0.09)' }],
];

/** Desktop frame widths (§4): the sync leaves these out on purpose. */
const NOT_ON_A_PHONE = [
  'w-rail', 'w-rail-collapsed', 'w-aside', 'w-aside-wide', 'w-sections', 'w-preview', 'w-steps', 'w-work', 'stripe', 'w-storefront',
];

/** A naive reader: one `--mise-x: value;` per line, only before the @theme block. */
function readCss(): Map<string, string> {
  const root = css.slice(0, css.indexOf('@theme inline'));
  const raw = new Map<string, string>();
  for (const m of root.matchAll(/^\s*--mise-([a-z0-9-]+):\s*([^;]+);/gm)) raw.set(m[1], m[2].trim());
  const resolve = (v: string): string => v.replace(/var\(--mise-([a-z0-9-]+)\)/g, (_, n) => resolve(raw.get(n) as string));
  return new Map([...raw].map(([k, v]) => [k, resolve(v)]));
}

/** `rgba(73,66,61,.72)` → `rgba(73, 66, 61, 0.72)` etc., so the css text compares with the table. */
function normalise(v: string): string | number {
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(v);
  if (rgba) return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${Number(rgba[4])})`;
  const unit = /^([\d.]+)(px|ms)$/.exec(v);
  if (unit) return Number(unit[1]);
  const family = /^'([^']+)'/.exec(v);
  if (family) return family[1];
  throw new Error(`readCss: unhandled value ${v}`);
}

function get(obj: unknown, dotted: string): unknown {
  return dotted.split('.').reduce<any>((o, k) => o?.[k], obj);
}

describe('generated tokens', () => {
  test.each(EXPECTED)('--mise-%s is exported as %s', (_name, exportPath, expected) => {
    expect(get(mise, exportPath)).toBe(expected);
  });

  test.each(SHADOWS)('--mise-%s is parsed into its parts', (_name, key, expected) => {
    expect(mise.shadow[key as keyof typeof mise.shadow]).toEqual(expected);
  });

  test('the hand-typed table agrees with tokens.css, so nothing was changed or dropped upstream unnoticed', () => {
    const fromCss = readCss();
    for (const [name, , expected] of EXPECTED) {
      expect(fromCss.has(name)).toBe(true);
      expect(normalise(fromCss.get(name) as string)).toBe(expected);
    }
    for (const [name, , expected] of SHADOWS) {
      const m = /^(\S+) (\S+) (\S+) (rgba\(.*\))$/.exec(fromCss.get(name) as string);
      expect(m).not.toBeNull();
      const [x, y, blur] = [m![1], m![2], m![3]].map((v) => Number(v.replace('px', '')));
      expect({ offsetX: x, offsetY: y, blur, spread: 0, color: normalise(m![4]) }).toEqual(expected);
    }
  });

  test('every token in tokens.css is either exported or deliberately left out', () => {
    const covered = new Set([...EXPECTED.map(([n]) => n), ...SHADOWS.map(([n]) => n), ...NOT_ON_A_PHONE]);
    const uncovered = [...readCss().keys()].filter((n) => !covered.has(n));
    expect(uncovered).toEqual([]);
    const gone = [...covered].filter((n) => !readCss().has(n));
    expect(gone).toEqual([]);
  });

  test('exports hold no more than the css declares', () => {
    const counts = (g: object) => Object.keys(g).length;
    expect(counts(mise.palette)).toBe(7);
    expect(counts(mise.derived)).toBe(3);
    expect(counts(mise.surfaces)).toBe(7);
    expect(counts(mise.ink)).toBe(4);
    expect(counts(mise.radius)).toBe(5);
    expect(counts(mise.height)).toBe(5);
    expect(counts(mise.fontSize)).toBe(7);
    expect(counts(mise.shadow)).toBe(2);
    expect(counts(mise.duration)).toBe(4);
  });

  test('the header names the web commit, and the copied css is the file that commit had', () => {
    expect(mise.tokensSource.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(mise.tokensSource.sha256).toBe(crypto.createHash('sha256').update(css).digest('hex'));
    const generated = fs.readFileSync(path.join(__dirname, '../tokens.generated.ts'), 'utf8');
    expect(generated.split('\n')[1]).toBe(`// Source: 51Eat/web resources/js/mise/tokens.css @ ${mise.tokensSource.commit}`);
  });

  test('src/tokens.generated.ts is what the sync writes for scripts/tokens.source.css', () => {
    const { repository, path: p, commit } = mise.tokensSource;
    expect(fs.readFileSync(path.join(__dirname, '../tokens.generated.ts'), 'utf8')).toBe(
      generate(css, { repository, path: p, commit }),
    );
  });

  test('colours are light-only: no dark exports', () => {
    expect(Object.keys(mise).filter((k) => /dark/i.test(k))).toEqual([]);
  });
});

describe('sync-tokens --check', () => {
  let web: string;

  const git = (...args: string[]) =>
    execFileSync('git', ['-C', web, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args]);

  /** Commits `tokens` as the web's tokens.css, along with a file that is not it, and checks that commit. */
  function checkAfterWebCommit(tokens: string) {
    fs.writeFileSync(path.join(web, 'resources/js/mise/tokens.css'), tokens);
    fs.appendFileSync(path.join(web, 'unrelated.txt'), 'x');
    git('add', '.');
    git('commit', '-qm', 'web commit');
    const script = path.join(__dirname, '../../scripts/sync-tokens');
    return spawnSync('node', [script, '--web', web, '--ref', 'HEAD', '--check'], { encoding: 'utf8' });
  }

  beforeEach(() => {
    web = fs.mkdtempSync(path.join(os.tmpdir(), 'mise-web-'));
    fs.mkdirSync(path.join(web, 'resources/js/mise'), { recursive: true });
    git('init', '-q');
  });

  afterEach(() => fs.rmSync(web, { recursive: true, force: true }));

  test('passes on a web commit that leaves tokens.css alone', () => {
    const result = checkAfterWebCommit(css);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  test.each([
    ['a token value', css.replace('#b84328', '#b84329')],
    ['only a comment', `${css}/* note */\n`],
  ])('fails when tokens.css changes %s', (_what, changed) => {
    expect(changed).not.toBe(css);
    const result = checkAfterWebCommit(changed);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tokens.generated.ts');
    expect(result.stderr).toContain('tokens.source.css');
  });
});
