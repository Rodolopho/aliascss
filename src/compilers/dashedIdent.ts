/**
 * Properties whose values are names written with two leading dashes (CSS
 * "dashed idents"): anchor names, scroll/view timeline names, custom
 * @position-try rules, custom font palettes.
 *
 * In these properties `--name` is a name, never a CSS variable, so the usual
 * `--x` → `var(--x)` rule must not apply. This compiler runs after static class
 * names and before the variable handling in getPropertyAndValue.
 *
 *   anchor-name-menu              anchor-name: --menu
 *   anchor-name--menu             anchor-name: --menu      (was var(--menu))
 *   anchor-name---menu            anchor-name: --menu      (was ----menu)
 *   anchor-name-menu__card        anchor-name: --menu, --card
 *   anchor-name(--menu,--card)    anchor-name: --menu, --card  (was var(--menu), var(--card))
 *   position-anchor-auto          position-anchor: auto    (was --auto)
 *   timeline-scope-all            timeline-scope: all      (was --all)
 *   animation-timeline(scroll(root_block))   animation-timeline: scroll(root block)
 *   scroll-timeline(--hero_y)     scroll-timeline: --hero y    (was var(--hero y))
 *   scroll-timeline-hero_y        scroll-timeline: --hero y
 *   position-try-fallbacks(--below,flip-block)   position-try-fallbacks: --below, flip-block
 *
 * A real variable is still possible with the explicit forms, which this
 * compiler leaves alone: anchor-name--var--x  →  anchor-name: var(--x),
 * and var(...) written inside a value.
 */

type Mode =
    /** Every item is one name: bare words get "--" added (anchor-name-menu → --menu) */
    | 'name'
    /** Each item is a name followed by other values (scroll-timeline: --hero y) */
    | 'shorthand'
    /** Values are written as they are; "--x" stays a name, nothing is added */
    | 'keep';

interface Rule {
    mode: Mode;
    /** Words that are keywords, not names */
    keywords: string[];
}

const GLOBAL = ['inherit', 'initial', 'unset', 'revert', 'revert-layer'];

export const DASHED_IDENT_PROPERTIES: { [property: string]: Rule } = {
    'anchor-name': { mode: 'name', keywords: ['none'] },
    'anchor-scope': { mode: 'name', keywords: ['none', 'all'] },
    'position-anchor': { mode: 'name', keywords: ['auto', 'none'] },
    'animation-timeline': { mode: 'name', keywords: ['auto', 'none'] },
    'scroll-timeline-name': { mode: 'name', keywords: ['none'] },
    'view-timeline-name': { mode: 'name', keywords: ['none'] },
    'timeline-scope': { mode: 'name', keywords: ['none', 'all'] },
    'scroll-timeline': { mode: 'shorthand', keywords: ['none'] },
    'view-timeline': { mode: 'shorthand', keywords: ['none'] },
    'position-try-fallbacks': { mode: 'keep', keywords: [] },
    'position-try': { mode: 'keep', keywords: [] },
    'font-palette': { mode: 'keep', keywords: [] },
};

export function isDashedIdentProperty(property: string): boolean {
    return Object.prototype.hasOwnProperty.call(DASHED_IDENT_PROPERTIES, property);
}

/** `_` is a space; `\_` stays an underscore (same rule as other function values). */
const spaces = (s: string) => s.replace(/\\_|_/g, (m) => (m === '_' ? ' ' : '_'));

/** Splits on commas that aren't inside parentheses. */
function splitTopLevel(s: string, sep: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        else if (depth === 0 && s.startsWith(sep, i)) {
            out.push(s.slice(start, i));
            start = i + sep.length;
            i += sep.length - 1;
        }
    }
    out.push(s.slice(start));
    return out.map((x) => x.trim()).filter(Boolean);
}

/** One name: keywords, functions and var() stay as written; anything else gets exactly two leading dashes. */
function asName(word: string, rule: Rule): string {
    if (rule.keywords.indexOf(word) !== -1 || GLOBAL.indexOf(word) !== -1) return word;
    if (/^[a-z-]*\(/i.test(word)) return word; // scroll(), view(), var(), palette-mix()…
    return '--' + word.replace(/^-+/, '');
}

function compileItem(item: string, rule: Rule): string {
    if (rule.mode === 'keep') return item;
    if (rule.mode === 'name') return asName(item, rule);
    // shorthand: the first word is the name, the rest (axis, inset) as written
    const [first, ...rest] = splitTopLevel(item, ' ');
    return [asName(first, rule), ...rest].join(' ');
}

/**
 * @param property  the full CSS property name (after alias lookup), e.g. "anchor-name"
 * @param valuePortion  the class name minus the property key, as getPropertyAndValue has it:
 *                      "-menu", "--menu", "-menu__card", "(--menu,--card)", "(scroll(root_block))"
 * @returns the CSS value, or null to let the normal processing continue
 */
export default function compileDashedIdent(property: string, valuePortion: string): string | null {
    const rule = DASHED_IDENT_PROPERTIES[property];
    if (!rule || !valuePortion) return null;

    // Explicit variables keep their existing meaning
    if (/^--var--/.test(valuePortion)) return null;
    // A fallback-style variable (anchor-name--x:value) is a variable too
    if (/^--[a-zA-Z][\w-]*:/.test(valuePortion)) return null;

    // Function form: property(value) — commas separate items, _ is a space
    const fn = valuePortion.match(/^\((.+)\)$/);
    if (fn) {
        const items = splitTopLevel(spaces(fn[1]), ',');
        return items.map((item) => compileItem(item, rule)).join(', ') || null;
    }

    // Class form: the leading dash is the separator; __ separates items, _ is a space
    const  raw = rule.mode === 'keep' && /^--[a-zA-Z]/.test(valuePortion) ? valuePortion : valuePortion.replace(/^-/, '');
    if (!raw) return null;
    const items = raw.split('__').map((x) => spaces(x).trim()).filter(Boolean);
    if (rule.mode === 'keep') {
        // Hyphens belong to the value here (flip-block, --my-try); only __ and _ are separators
        return items.join(', ');
    }
    return items.map((item) => compileItem(item, rule)).join(', ');
}
