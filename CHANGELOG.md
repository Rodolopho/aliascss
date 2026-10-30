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