## 1.5.7

### Added
- `display: flow-root`: `d-flow-root`.
- `position-area` takes any pair of keywords, physical or logical: `position-area-top-center`, `position-area-span-left-bottom`, `position-area-self-x-start-y-end`. Before, only a few listed pairs compiled.
- `anchor-center` for `justify-self` and `place-self`: `justify-self-anchor-center`, `place-self-anchor-center-start`.
- `position-visibility`: `anchor-visible` (`-avi`) and `anchor-valid` (`-avl`).
- Groups without a prefix, exports and named groups accept more kinds of class:
  - Selectors for other elements: `[c-red,_li-c-blue]--as-menu`.
  - Scopes: `[@components-c-red,@md-c-blue]--as-note`. A class without a scope still beats a scoped one, so `[c-red,@md-c-blue]` stays red.
  - `x-` components: `[x-stack,@md-flex-direction-row]--as-toolbar`, `class-save="x-button fw-600"`.
- An export can replace a built-in component: `[p-8px-16px,br-4px]--as-x-button` makes `x-button` your own. In the browser script, put the export before the first element that uses the class.

### Fixed
- `font-variation-settings`: `fvs-wght-500` → `"wght" 500` (was `"wght",500`), `fvs-wght-500-opsz-12` → `"wght" 500, "opsz" 12`, `fvs-slnt--10` → `"slnt" -10`. `fvs-normal` and a variable as the last value (`fvs-wght--x-w`) work.
- `font-feature-settings`: `ffs-tnum-1` → `"tnum" 1` (was `"tnum" -1`), `ffs-liga-0` → `"liga" 0`, `ffs-normal` → `normal`.
- `anchor()` and `anchor-size()` keep the anchor name: `top(anchor(--menu_bottom))` and `top-anchor(--menu_bottom)` → `anchor(--menu bottom)`. Before, the output was invalid.
- `color()` in the dash form: `c-color(display-p3_0.5_0.2_0.1)` → `color(display-p3 0.5 0.2 0.1)`.
- `place-content-normal` → `place-content: normal` (was `-normal`).
- A variable as the fallback of another variable: `bgc--x-bg:--x-bg2` → `var(--x-bg, var(--x-bg2))`, `c--x-c:--x-d:red` → `var(--x-c, var(--x-d, red))`.
- Fallbacks in `px`, `py`, `mx` and `my`: `px--x-p:4px` → `var(--x-p, 4px)` on both sides.
- `var()` and vendor-prefixed values in a variable definition: `--x-foo:var(--x-b,4px)` and `--x-foo:-webkit-box` stay as written.
- Variables whose name ends in `ring` keep their value: `--x-focus-ring:red` → `red` (was a whole `box-shadow:…` declaration). For a color token, end the name in `-color`: `--x-ring-color:accentRA1000`.
- `ring-2px` and other `ring-` values that aren't colors log a warning. Before, they compiled to a `box-shadow` containing `undefined`.
- Browser: names defined with `--as-name` or `class-name="…"` no longer log "can't compile" when you use them.

### Changed
- `position-visibility-anchors-visible` and `-av` compile to `anchor-visible`, the current name of the deprecated `anchors-visible`.
- `position-area` short codes (`tl`, `t`, `c`, `e`, `se`, `sa`, `tsl` …) are removed. Write the keywords: `position-area-top-left`.

## 1.5.6

### Fixed
- Named groups with an `@` scope are read by the CLI: `class-panel[@md]="p-32px d-grid"` (the attribute was skipped).
- Browser: a group attribute works on an element that has no `class` attribute: `<div class-card="p-24px">`.

### Changed
- Browser: `class:name` groups need `useColon: true`, the same as the CLI. `class-name` and `class_name` work by default.
## 1.5.5

### Fixed
- `background-position`, `background-position-x` and `background-position-y` keep negative values: `bgp--200%-0` → `-200% 0`, `bgp-left--10px-top` → `left -10px top`, `bgp-left-10px__right--5px` → `left 10px, right -5px`. `50p` no longer adds an extra space after `%`.
- Vendor-prefixed properties work inside groups and exports: `[-webkit-line-clamp-2,d-grid]--as-x`, `--hover[-webkit-line-clamp-3]--as-y`.
- Bare elements work inside pseudo-functions: `--has(nav)`, `--is(h1,h2)`, `--not(p)`, `--where(a)`, `--has(input--checked)`. Before, they compiled to an empty `:has()`. `--has(_nav)` still works, and `--has(__nav)` is still `:has(> nav)`.
- `border-top-0`, `border-bottom-0`, `border-left-0`, `border-right-0` (and `bt-0` …) compile without a warning.
- Generated static classes: no more empty declarations (`adu-` → `animation-duration:`) and no more keys containing spaces that no class could match. About 600 unusable entries removed.
- Invalid values removed from the value lists:
  - `none` from `min-width`, `min-height`, `min-block-size`, `min-inline-size`, `gap`, `row-gap`, `grid-gap`, `grid-row-gap`, `grid-column-gap`, and every `scroll-padding-*`.
  - `text-decoration-style`: no more `groove`, `ridge`, `inset`, `outset`, `none`, `hidden`. `text-decoration`: no more `groove`, `ridge`, `inset`, `outset`, `hidden`.
  - `break-inside`: only `auto`, `avoid`, `avoid-page`, `avoid-column`, `avoid-region`.
  - `display: compact` and `display: container`; `outline-style: hidden`; `text-align: auto`; `scroll-timeline-axis: none`; `justify-items: unsafe`; `zoom: reset`.
  - `contain-intrinsic-*: auto` on its own (it needs a length).
  - The `normal|` typo in `font-language-override`.
- `box-reflect` compiles to `-webkit-box-reflect`, the property browsers support.
- Static classes: `tdsd2` is `text-decoration-style: double` (was `doubled`); `wwow` and `owww` removed.

### Changed
- A property or alias with no value is not a class: `fs`, `c`, `adu`, `fs-` compile to nothing. Before, they compiled to `property: initial` with a warning comment, which also styled unrelated elements that happened to use these short class names.
- Removed non-standard properties: `inset-area` (use `position-area`), `block-overflow`, `border-boundary`.

## 1.5.4



### Breaking
- `!important` is `--imp` (or `--important`) at the end: `c-red--imp`. `-i` is no longer important, so `d-i` (`display: inline`), `fst-i` (`font-style: italic`) and `bs-i` (`border-style: inset`) work as value codes again.
- Breakpoints need the `@`: `@md-d-none`. The bare form (`md-d-none`) compiled as a property in some cases (`print-color-adjust-exact` became `@media print`) and now compiles to nothing. `dark-` and `light-` still work without `@`.
- In anchor and timeline properties, `--name` is a name, not a variable: `anchor-name--menu` → `anchor-name: --menu`. Write `anchor-name--var--x` for `var(--x)`. Applies to `anchor-name`, `anchor-scope`, `position-anchor`, `animation-timeline`, `scroll-timeline`, `view-timeline` (and their `-name` forms), `timeline-scope`, `position-try`, `position-try-fallbacks`, `font-palette`.
- 77 aliases of rarely used properties removed. The full property name always works: `background-blend-mode-multiply` instead of `bgbm-multiply`. Where two properties shared an alias, the more common one keeps it.

### Added
- Dashed names compile without writing the dashes: `anchor-name-menu` → `--menu`, `anchor-name-menu__card` → `--menu, --card`, `scroll-timeline-hero_y` → `--hero y`.
- Keyframe steps with a single class need no brackets: `@25-tf-translateY-3px`, `@25dn`, `@[25]-dn`.
- `@light-` media prefix (`prefers-color-scheme: light`).

### Fixed
- Length values that are keywords no longer keep a leading dash: `w-stretch`, `gap-normal`, `fb-content` (188 properties).
- Position keywords split correctly: `transform-origin-left-10px` → `left 10px`, `background-position-right-3rem-bottom-1rem`.
- `flex-flow` with two values and `balance`: `flex-flow-row-wrap`, `flex-flow-wrap-balance`.
- Blend modes with a dash: `background-blend-mode-color-burn` compiled to `color, burn`.
- `font-variant-alternates` and `font-variant-east-asian` compiled nothing.
- `align-content` short code `s` was defined twice.
- `background-repeat` with two values (`repeat-x`-style pairs) compiles correctly.
- Exporting to several names: `[p-8px]--as-[chip,tag]` creates `.chip` and `.tag`.
- `x-import-utils-classes`: the dark-mode values were dropped; every dark rule now compiles.
- `text-decoration-style` short codes `tdsd/double` and `tdsd/dashed` were swapped.
## 1.5.3

### Fixed
- Browser runtime: a page with a `keyframes-…` element threw "Cannot read properties of undefined (reading 'has')" and stopped styling every element after it (1.5.2 regression).
- Decimals with a leading dot: `o-.5`, `m-.5rem`, `scale-.98`, `--x-o:.5` compile to `0.5`. Before, they compiled to a negative value or an empty rule. `0.5` stays the recommended form.
- `w-var(--x-w)` and other `-var(…)` values compile (`width: var(--x-w)`), fallbacks included.

### Added
- `display-webkit-box` / `d-webkit-box`.
## 1.5.2

### Fixed
- grid-column / grid-row: a negative number after "/" is kept (`gc-1/-1` → `grid-column: 1 / -1`; it compiled to `1 / 1`).
- grid-template-columns / grid-auto-columns: decimal values compile correctly.
- Keyframes (browser runtime): each @keyframes rule is written once, instead of again on every re-print.
- Keyframes: names keep working when HTML lower-cases the attribute; the CLI lower-cases names to match.
- Keyframes: a single stop accepts an optional dash and %, and empty rules are skipped.

### Added
- `w-var(--x-width)` and other `-var(…)` values are accepted (same as `w--x-width`).
- `display-webkit-box`.
- `cursor-grab` (and other cursor keywords that didn't compile).

### Unchanged by design
- Multi-stop keyframes use `@[0,25,50][…]` only; the colon form is not supported.
- `--s-` and `--sb-` stay selector aliases, so variables must start with `--x-`.

## AliasCSS 1.5.1

A reliability release: fewer surprises in the browser, quieter consoles and correct negative values everywhere.

### Fixes

- **Negative values after `:`**
  `--gap:-8px` and fallbacks like `m--gap:-8px` lost their minus sign and compiled to `8px`. They now compile to `-8px`, the same as `m--8px`. `:--8px` still works too.
  ```html
  <div class="--x-offset:-8px m--x-offset:-4px"></div>
  <!-- --x-offset: -8px;  margin: var(--x-offset, -4px) -->
  ```

- **Script no longer needs `defer`**
  Loading `aliascss.js` in `<head>` without `defer` threw `Failed to execute 'observe' on 'MutationObserver'` and stopped styling new content. The script now waits for the page, with or without `defer`.

- **`hidden` always hides**
  `<div hidden class="x-stack">` stayed visible, because any class that sets `display` beats the browser's built-in `[hidden]` style. AliasCSS now adds one rule to the `reset` layer, so `hidden` wins over every display class. `hidden="until-found"` keeps its normal behaviour. This applies to the browser script and to the CLI output.

- **Wrong CSS for values that can't be compiled**
  A typo such as `bgc-slateTheme13` produced `.bgc-slateTheme13{slateTheme13}`, with the property missing. It now produces `background-color: slateTheme13` and one clear warning.

- **`x-button-icon` with `x-button-sm`**
  Icon buttons combined with a size modifier could shrink to a few pixels wide. They now stay square, and icons inside any `x-button` no longer shrink.

### Improvements

- **Quieter console**
  Plain class names that aren't AliasCSS (`card-title`, `active`, export names) are no longer reported. Previously each one logged two messages. Classes that look like AliasCSS but fail still get exactly one warning:
1.5.0
New
- _.(class-name) for class names with "-" after combinators
- Attribute selectors inside groups: [d-block,[aria-current=true]-c-red]
- x-row / x-col (flex + gap, no negative margins), x-arrow, x-absolute-*, dividers
- Pseudo aliases for range/progress parts, :user-valid, :open, :modal, ::picker(select)
- # is optional in colors (c-#fff and c-fff)
- Warnings: the failing item in a group, calc() without spaces, ::before:hover
- CLI: --help, the real --version, exit code 1 on errors, works on Windows

Fixed
- --not(...) with a property function after it
- Long pseudo names (--placeholder-shown, --scrollbar-thumb, --target-text)
- --nth-last-of-type-N, the --nthot alias
- Keywords no longer change class names (_.childbox)
- Watch mode: no corrupted output, new and deleted files handled, chokidar 4
- Class extraction when no ignore list is set

Changed
- theme() is now Theme()
- postcss removed from the browser build (smaller file)
- Only classes that look like AliasCSS are reported in the console