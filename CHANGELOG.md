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