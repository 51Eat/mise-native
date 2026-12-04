// The parser against altered copies of tokens.css: it has to follow the file
// and refuse to guess, not just produce today's output.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parseTokens } from '../../scripts/lib/mise-tokens';

const css = fs.readFileSync(path.join(__dirname, '../../scripts/tokens.source.css'), 'utf8');

const without = (name: string) => css.replace(new RegExp(`^.*--mise-${name}:.*$`, 'm'), '');
const replace = (from: string | RegExp, to: string) => {
  const out = css.replace(from, to);
  expect(out).not.toBe(css);
  return out;
};

describe('parseTokens', () => {
  test('a changed value shows up in the output', () => {
    const out = parseTokens(replace('--mise-tomato: #b84328', '--mise-tomato: #C0FFEE'));
    expect(out.palette.tomato).toBe('#c0ffee');
    expect(out.palette.pine).toBe('#4a6843');
  });

  test('a var() follows its target: page is whatever milk is', () => {
    const out = parseTokens(replace('--mise-milk: #f9f6f1', '--mise-milk: #fafafa'));
    expect(out.palette.milk).toBe('#fafafa');
    expect(out.surfaces.page).toBe('#fafafa');
    expect(out.ink.inkInvert).toBe('#fafafa');
  });

  test('rgba spacing and a leading-dot alpha are normalised', () => {
    const out = parseTokens(replace('rgba(73, 66, 61, 0.72)', 'rgba(73,66,61,.72)'));
    expect(out.ink.ink2).toBe('rgba(73, 66, 61, 0.72)');
  });

  test('a removed palette token stops the sync', () => {
    expect(() => parseTokens(without('pine'))).toThrow(/--mise-pine is missing/);
  });

  test('a removed token a skip entry names stops the sync', () => {
    expect(() => parseTokens(without('w-rail'))).toThrow(/SKIPPED lists --mise-w-rail/);
  });

  test('a token with no mapping stops the sync instead of being dropped', () => {
    expect(() => parseTokens(replace('--mise-pine:', '--mise-brand-new: 4px;\n    --mise-pine:'))).toThrow(
      /no mapping: --mise-brand-new/,
    );
  });

  test('a new token in a prefix group is picked up without code changes', () => {
    const out = parseTokens(replace('--mise-radius-pill:', '--mise-radius-chip: 7px;\n    --mise-radius-pill:'));
    expect(out.radius.chip).toBe(7);
    expect(Object.keys(out.radius)).toHaveLength(6);
  });

  test('a unit that is not the expected one stops the sync', () => {
    expect(() => parseTokens(replace('--mise-duration-hover: 100ms', '--mise-duration-hover: 0.1s'))).toThrow(/duration-hover.*ms/);
    expect(() => parseTokens(replace('--mise-text-body: 16px', '--mise-text-body: 1rem'))).toThrow(/text-body.*px/);
  });

  test('a var() to an undeclared token stops the sync', () => {
    expect(() => parseTokens(replace('--mise-page: var(--mise-milk)', '--mise-page: var(--mise-nope)'))).toThrow(/mise-nope/);
  });

  test('a dark block stops the sync, since the package ships light tokens only', () => {
    expect(() => parseTokens(`${css}\n.dark { --mise-milk: #000000; }\n`)).toThrow(/light tokens only/);
  });

  test('tokens outside :root, such as the @theme aliases, are not read', () => {
    const out = parseTokens(css);
    expect(JSON.stringify(out)).not.toMatch(/breakpoint|lap/);
  });
});
