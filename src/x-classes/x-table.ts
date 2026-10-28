// AliasCSS table components
// ------------------------------------------------------------------
// Base:      x-table                 (on <table>)
// Variants:  x-table-striped         zebra rows
//            x-table-bordered        full cell grid
//            x-table-minimal         no row lines, airy
//            x-table-compact         dense rows
//            x-table-card            (on a wrapper <div>) rounded card + horizontal scroll
// Behaviors: x-table-hover           row hover highlight
//            x-table-sticky          sticky header (needs a scroll container, e.g. x-table-card with a max-height)
//            x-table-num             (on <th>/<td>) right-aligned tabular numbers
// Selected rows: <tr aria-selected="true">
//
// Variants and behaviors combine: class="x-table x-table-striped x-table-hover x-table-compact"
//
// Variables (all optional, with token fallbacks):
//   --x-table-cell-padding      (12px 16px)   set as --x-table-cell-padding:(6px_12px)
//   --x-table-font-size         (14px)
//   --x-table-color             (slateTheme12)
//   --x-table-border-color      (slateTheme6)  row lines / grid
//   --x-table-head-bg           (slateTheme2)
//   --x-table-head-color        (slateTheme11)
//   --x-table-head-font-size    (12px)
//   --x-table-head-border-color (slateTheme6)
//   --x-table-stripe-bg         (slateTheme2)
//   --x-table-hover-bg          (slateTheme3)
//   --x-table-selected-bg       (accentRATheme200)
//   --x-table-card-bg           (slateTheme1)
//   --x-table-radius            (12px)
// ------------------------------------------------------------------

const tableComponents = {

  'x-table':{
    type:'statement',
    statement:`
      @components[w-100%,border-collapse-separate,border-spacing-0,fs--x-table-font-size:14px,lh-20px,c--x-table-color:slateTheme12,text-align-left]
      @components_th[padding(var(--x-table-cell-padding,12px_16px)),fs--x-table-head-font-size:12px,fw-600,les-0.04em,text-transform-uppercase,c--x-table-head-color:slateTheme11,bgc--x-table-head-bg:slateTheme2,border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-table-head-border-color:slateTheme6,vertical-align-bottom,white-space-nowrap]
      @components_td[padding(var(--x-table-cell-padding,12px_16px)),border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-table-border-color:slateTheme6,vertical-align-middle]
      @components_tbody__tr[transition-property-background-color,transition-duration-0.15s]
      @components_tbody__tr[aria-selected=true]-bgc--x-table-selected-bg:accentRATheme200
      @components_tfoot_td[fw-600,c-slateTheme12,border-bottom-width-0px]
      @components_caption[caption-side-bottom,p-12px-16px,fs-13px,c-slateTheme11,text-align-left]
    `
  },

  // ---------------- Variants ----------------
  'x-table-striped':{
    type:'statement',
    statement:`@components_tbody__tr--nth-child(even)-bgc--x-table-stripe-bg:slateTheme2`
  },

  'x-table-bordered':{
    type:'statement',
    statement:`
      @components-border-collapse-collapse
      @components_th[border-width-1px,border-style-solid,border-color--x-table-border-color:slateTheme6]
      @components_td[border-width-1px,border-style-solid,border-color--x-table-border-color:slateTheme6]
    `
  },

  'x-table-minimal':{
    type:'statement',
    statement:`--x-table-border-color:transparent --x-table-head-bg:transparent --x-table-head-border-color:slateTheme7`
  },

  'x-table-compact':{
    type:'statement',
    statement:`--x-table-cell-padding:(6px_12px) --x-table-font-size:13px --x-table-head-font-size:11px`
  },

  // Wrapper: <div class="x-table-card"><table class="x-table">…</table></div>
  'x-table-card':{
    type:'statement',
    statement:`
      @components[d-block,w-100%,overflow-x-auto,box-sizing-border-box,border-width-1px,border-style-solid,border-color--x-table-border-color:slateTheme6,br--x-table-radius:12px,bgc--x-table-card-bg:slateTheme1]
      @components_tbody__tr--last-child__td-border-bottom-width-0px
    `
  },

  // ---------------- Behaviors ----------------
  // [class] bumps specificity so hover wins over striped rows
  'x-table-hover':{
    type:'statement',
    statement:`@components-[class]_tbody__tr--hover-bgc--x-table-hover-bg:slateTheme3`
  },

  // Sticks to the nearest scroll container (page, or a wrapper with max-height + overflow)
  'x-table-sticky':{
    type:'statement',
    statement:`@components_thead_th[position-sticky,t-0,zi-1]`
  },

  // On <th>/<td>: <td class="x-table-num">1,240.50</td>
  'x-table-num':{
    type:'statement',
    statement:`@components[text-align-right,font-variant-numeric-tabular-nums]`
  },
};

export default tableComponents;