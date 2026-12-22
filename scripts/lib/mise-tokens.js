// @ts-check
// Parses the web's Mise tokens.css and renders src/tokens.generated.ts.
//
// The sync is strict on purpose. Every `--mise-*` custom property in `:root`
// must either map to a group below or be listed in SKIPPED with a reason, and
// every named token a group expects must exist. A token added, renamed or
// removed upstream therefore stops the sync instead of silently going missing.

const crypto = require("node:crypto");

/** Custom properties we deliberately don't generate, with the reason. */
const SKIPPED = {
  "w-rail": "desktop frame width (§4); frames A–D are not applied on phones",
  "w-rail-collapsed": "desktop frame width (§4)",
  "w-aside": "desktop frame width (§4)",
  "w-aside-wide": "desktop frame width (§4)",
  "w-sections": "desktop frame width (§4)",
  "w-preview": "desktop frame width (§4)",
  "w-steps": "desktop frame width (§4)",
  "w-work": "desktop frame width (§4)",
  stripe: "Frame D tomato stripe (§4)",
  "w-storefront": "storefront reading width on a 1440px card",
};

/** @typedef {"color" | "px" | "ms" | "shadow" | "family"} Kind */
/**
 * @typedef {object} Group
 * @property {string} name  exported const name in tokens.generated.ts
 * @property {Kind} kind
 * @property {string[]} [names]  exact token names (without `mise-`); each must exist
 * @property {RegExp} [prefix]  every token matching it joins the group; the first capture is the key
 * @property {string} doc
 */

/** @type {Group[]} */
const GROUPS = [
  {
    name: "palette",
    kind: "color",
    names: ["tomato", "pine", "cider", "olive", "fleece", "stone", "milk"],
    doc: "The seven palette colours. Each one has exactly one meaning (R1).",
  },
  {
    name: "derived",
    kind: "color",
    names: ["tomato-hover", "tomato-on-dark", "fleece-strong"],
    doc: "Darkened or lightened variants of the palette, not new hues.",
  },
  {
    name: "surfaces",
    kind: "color",
    names: ["shell", "page", "paper", "tint", "border", "border-strong", "border-control"],
    doc: "Backgrounds, hairlines and the form-control outline.",
  },
  {
    name: "ink",
    kind: "color",
    names: ["ink-1", "ink-2", "ink-3", "ink-invert"],
    doc: "Text ramp. ink3 is meta only, never body (R8.2).",
  },
  {
    name: "focus",
    kind: "color",
    names: ["ring"],
    doc: "Focus ring colour (R8.3). Use `focus.ring`.",
  },
  { name: "radius", kind: "px", prefix: /^radius-(.+)$/, doc: "Corner radii (R3.2). Nothing outside this scale." },
  { name: "height", kind: "px", prefix: /^h-(.+)$/, doc: "Control and row heights (R3.3). Visual heights, not touch targets." },
  { name: "fontSize", kind: "px", prefix: /^text-(.+)$/, doc: "Type scale (R2.2). Hard caps." },
  {
    name: "shadow",
    kind: "shadow",
    prefix: /^shadow-(.+)$/,
    doc: "CSS box shadows, parsed. See shadowStyle() in mobile.ts for the React Native form.",
  },
  { name: "duration", kind: "ms", prefix: /^duration-(.+)$/, doc: "Motion durations in ms (R6.1)." },
  {
    name: "webFontFamily",
    kind: "family",
    prefix: /^font-(.+)$/,
    doc: "First family of the web font stacks. These are CSS names, not the names the apps register with expo-font; see `fonts` in mobile.ts.",
  },
];

/** @param {string} css */
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/**
 * Returns the body of the first top-level rule whose selector is exactly `selector`.
 * @param {string} css  comment-free css
 * @param {string} selector
 */
function ruleBody(css, selector) {
  let depth = 0;
  let selectorStart = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") {
      if (depth === 0 && css.slice(selectorStart, i).trim() === selector) {
        let d = 1;
        for (let j = i + 1; j < css.length; j++) {
          if (css[j] === "{") d++;
          else if (css[j] === "}" && --d === 0) return css.slice(i + 1, j);
        }
        throw new Error(`Unclosed ${selector} block`);
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) selectorStart = i + 1;
    }
  }
  throw new Error(`No top-level ${selector} block found in tokens.css`);
}

/**
 * Raw `--mise-*` declarations of `:root`, in file order, with var() references resolved.
 * @param {string} css
 * @returns {Map<string, string>} token name without the `--mise-` prefix → value
 */
function parseRoot(css) {
  const clean = stripComments(css);
  if (/\.dark\b|prefers-color-scheme\s*:\s*dark|\[data-theme/.test(clean)) {
    throw new Error("tokens.css has a dark mode block, but mise-native ships light tokens only (decision 3 of 51EAT-430)");
  }
  const body = ruleBody(clean, ":root");
  /** @type {Map<string, string>} */
  const raw = new Map();
  for (const decl of body.split(";")) {
    const trimmed = decl.trim();
    if (!trimmed) continue;
    const m = /^--mise-([a-z0-9-]+)\s*:\s*([\s\S]+)$/.exec(trimmed);
    if (!m) throw new Error(`Unrecognised declaration in :root: "${trimmed}"`);
    if (raw.has(m[1])) throw new Error(`--mise-${m[1]} is declared twice`);
    raw.set(m[1], m[2].trim().replace(/\s+/g, " "));
  }

  /** @param {string} name @param {string[]} chain @returns {string} */
  const resolve = (name, chain) => {
    if (chain.includes(name)) throw new Error(`var() cycle: ${[...chain, name].join(" → ")}`);
    const value = raw.get(name);
    if (value === undefined) throw new Error(`var(--mise-${name}) is not declared in :root (needed by ${chain.at(-1)})`);
    return value.replace(/var\(--mise-([a-z0-9-]+)\)/g, (/** @type {string} */ _, /** @type {string} */ ref) => resolve(ref, [...chain, name]));
  };
  /** @type {Map<string, string>} */
  const resolved = new Map();
  for (const name of raw.keys()) resolved.set(name, resolve(name, []));
  return resolved;
}

/** @param {string} name */
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** @param {string} v */
function parseColor(v) {
  const hex = /^#([0-9a-fA-F]{6})$/.exec(v);
  if (hex) return `#${hex[1].toLowerCase()}`;
  const rgba = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d*\.?\d+)\s*\)$/.exec(v);
  if (rgba) return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${Number(rgba[4])})`;
  throw new Error(`Not a colour: "${v}"`);
}

/** @param {string} v @param {"px" | "ms"} unit */
function parseLength(v, unit) {
  const m = new RegExp(`^(\\d*\\.?\\d+)${unit}$`).exec(v);
  if (!m) throw new Error(`Not a ${unit} value: "${v}"`);
  return Number(m[1]);
}

/** @param {string} v */
function parseShadow(v) {
  const m = /^(-?\d*\.?\d+)(?:px)? (-?\d*\.?\d+)(?:px)? (\d*\.?\d+)(?:px)? (?:(-?\d*\.?\d+)(?:px)? )?(rgba\([^)]*\))$/.exec(v);
  if (!m) throw new Error(`Not a supported box-shadow (offset-x offset-y blur [spread] colour): "${v}"`);
  return {
    offsetX: Number(m[1]),
    offsetY: Number(m[2]),
    blur: Number(m[3]),
    spread: m[4] === undefined ? 0 : Number(m[4]),
    color: parseColor(m[5]),
  };
}

/** @param {string} v */
function parseFamily(v) {
  const first = v.split(",")[0].trim().replace(/^['"]|['"]$/g, "");
  if (!first) throw new Error(`No font family in "${v}"`);
  return first;
}

/**
 * @param {Kind} kind
 * @param {string} value
 */
function parseValue(kind, value) {
  switch (kind) {
    case "color":
      return parseColor(value);
    case "px":
      return parseLength(value, "px");
    case "ms":
      return parseLength(value, "ms");
    case "shadow":
      return parseShadow(value);
    case "family":
      return parseFamily(value);
  }
}

/**
 * @param {string} css
 * @returns {Record<string, Record<string, unknown>>} group name → camelCase key → value
 */
function parseTokens(css) {
  const root = parseRoot(css);
  /** @type {Record<string, Record<string, unknown>>} */
  const out = {};
  const claimed = new Set();

  for (const group of GROUPS) {
    /** @type {Record<string, unknown>} */
    const values = {};
    out[group.name] = values;
    for (const name of group.names ?? []) {
      const raw = root.get(name);
      if (raw === undefined) throw new Error(`--mise-${name} is missing from tokens.css (expected in ${group.name})`);
      values[camel(name)] = parseValue(group.kind, raw);
      claimed.add(name);
    }
    if (group.prefix) {
      for (const [name, raw] of root) {
        const m = group.prefix.exec(name);
        if (!m || claimed.has(name)) continue;
        try {
          values[camel(m[1])] = parseValue(group.kind, raw);
        } catch (e) {
          throw new Error(`--mise-${name}: ${/** @type {Error} */ (e).message}`);
        }
        claimed.add(name);
      }
      if (Object.keys(values).length === 0) throw new Error(`No --mise-* token matches ${group.prefix} (group ${group.name})`);
    }
  }

  for (const name of Object.keys(SKIPPED)) {
    if (!root.has(name)) throw new Error(`SKIPPED lists --mise-${name}, which tokens.css no longer declares; remove it from scripts/lib/mise-tokens.js`);
  }
  const unmapped = [...root.keys()].filter((name) => !claimed.has(name) && !(name in SKIPPED));
  if (unmapped.length) {
    throw new Error(
      `tokens.css declares tokens with no mapping: ${unmapped.map((n) => `--mise-${n}`).join(", ")}. ` +
        "Add a group or a SKIPPED entry in scripts/lib/mise-tokens.js.",
    );
  }
  return out;
}

/** @param {unknown} value @param {number} indent @returns {string} */
function render(value, indent) {
  const pad = "  ".repeat(indent);
  if (typeof value === "string") return `'${value}'`;
  if (typeof value === "number") return String(value);
  const entries = Object.entries(/** @type {Record<string, unknown>} */ (value));
  /** @type {string[]} */
  const lines = entries.map(([k, v]) => `${pad}  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${render(v, indent + 1)},`);
  return `{\n${lines.join("\n")}\n${pad}}`;
}

/**
 * @param {string} css  tokens.css contents
 * @param {{ commit: string, repository: string, path: string }} source
 */
function generate(css, source) {
  const groups = parseTokens(css);
  const sha256 = crypto.createHash("sha256").update(css).digest("hex");
  const parts = [
    "// GENERATED by scripts/sync-tokens. Do not edit: change tokens.css in the web repo and re-sync.",
    `// Source: ${source.repository} ${source.path} @ ${source.commit}`,
    "",
    "/** Where these tokens came from. `sha256` is of the tokens.css bytes at `commit`. */",
    `export const tokensSource = ${render({ ...source, sha256 }, 0)} as const;`,
  ];
  for (const group of GROUPS) {
    parts.push("", `/** ${group.doc} */`, `export const ${group.name} = ${render(groups[group.name], 0)} as const;`);
  }
  return `${parts.join("\n")}\n`;
}

module.exports = { GROUPS, SKIPPED, parseTokens, generate };
