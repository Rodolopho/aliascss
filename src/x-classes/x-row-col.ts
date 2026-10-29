// ------------------------------------------------------------------
// x-row / x-col: 12-column grid (Bootstrap-style), built on flex + gap.
//
//   <div class="x-row">                       gap 16px (default)
//   <div class="x-row-lg">                    gap 24px  (xs 4, sm 8, md 16, lg 24, xl 32)
//   <div class="x-row-20px">                  any gap
//     <div class="x-col-4">…</div>            4 of 12 columns
//     <div class="x-col">…</div>              fill the remaining space (equal share)
//     <div class="x-col-auto">…</div>         as wide as its content
//     <div class="x-col-240px">…</div>        fixed width
//     <div class="x-col-offset-2 x-col-8">…</div>   skip 2 columns
//
// Responsive: write every breakpoint explicitly (plain classes beat breakpoint classes):
//   <div class="@xs-x-col-12 @sm-x-col-6 @lg-x-col-4">
//
// vars: --x-row-gap (16px), --x-row-gap-y (vertical gap, defaults to --x-row-gap)
// ------------------------------------------------------------------
const GAP = 'var(--x-row-gap,16px)';
const clean = (v: string) => v.trim().replace(/^-/, '');

// Width of N columns out of 12, with (12 - 1) gaps shared exactly
const spanWidth = (n: string | number) =>
  `calc((100% - 11 * ${GAP}) / 12 * ${n} + (${n} - 1) * ${GAP})`;

const row = (gap: string) =>
  `--x-row-gap:${gap};display:flex;flex-wrap:wrap;gap:var(--x-row-gap-y,var(--x-row-gap)) var(--x-row-gap);box-sizing:border-box;`;

const col = (v: string) => {
  if (v === '' || v === 'fill') return 'flex:1 1 0%;min-width:0;box-sizing:border-box;';
  if (v === 'auto') return 'flex:0 0 auto;width:auto;max-width:100%;box-sizing:border-box;';
  if (/^([1-9]|1[0-2])$/.test(v)) return `flex:0 0 ${spanWidth(v)};max-width:100%;min-width:0;box-sizing:border-box;`;
  return `flex:0 0 ${v};max-width:100%;min-width:0;box-sizing:border-box;`;   // 240px, 30%, 20rem…
};

const offset = (v: string) =>
  /^([0-9]|1[01])$/.test(v)
    ? `margin-inline-start:${v === '0' ? '0' : `calc((100% - 11 * ${GAP}) / 12 * ${v} + ${v} * ${GAP})`};`
    : `margin-inline-start:${v};`;

const range12 = Array.from({ length: 12 }, (_, i) => String(i + 1));

export default {
  'x-row': {
    type: 'group',
    compiler: (value: string) => row(clean(value) || '16px'),
    groups: { '': row('16px'), xs: row('4px'), sm: row('8px'), md: row('16px'), lg: row('24px'), xl: row('32px') },
  },
  'x-col': {
    type: 'group',
    compiler: (value: string) => col(clean(value)),
    groups: Object.fromEntries([...range12, '', 'fill', 'auto'].map(k => [k, col(k)])),
  },
  'x-col-offset': {
    type: 'group',
    compiler: (value: string) => offset(clean(value)),
    groups: Object.fromEntries(['0', ...range12.slice(0, 11)].map(k => [k, offset(k)])),
  },
};