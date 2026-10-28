// AliasCSS layout primitives
// ------------------------------------------------------------------
// Small, composable layouts that adapt to the space they're given,
// so most pages need far fewer @xs/@sm/@md classes.
//
// x-stack       vertical flow with consistent gap        (x-stack-end pushes an item to the bottom)
// x-cluster     wrapping row of items (tags, buttons)    (x-cluster-end pushes an item to the right)
// x-center      centered max-width container with side gutters
// x-grid        auto-filling responsive grid             (x-grid-fit stretches items when there are few)
// x-switcher    row of equal items that becomes a column below a threshold width
// x-sidebar     sidebar + content, wraps when content gets too narrow (x-sidebar-right flips it)
// x-cover       full-height section with a vertically centered child (x-cover-center)
// x-frame       fixed aspect-ratio crop for images/video
// x-reel        horizontal scrolling strip with snap
//
// Everything is in @components, so plain utilities override it:
//   class="x-stack g-24px"  or  class="x-grid g-8px"
// Or set the variables, e.g. class="x-grid --x-grid-min:180px".
// Note: custom properties inherit, so a variable set on an outer layout
// also reaches nested layouts of the same kind. Plain utilities don't have that issue.
// ------------------------------------------------------------------

const layout = {

  // <div class="x-stack">…</div>                     vars: --x-stack-gap (16px)
  'x-stack':{
    type:'statement',
    statement:`@components[d-flex,flex-direction-column,g--x-stack-gap:16px]`
  },
  'x-stack-end':{
    type:'statement',
    statement:`@components[margin-block-start-auto]`
  },

  // <div class="x-cluster">…</div>                   vars: --x-cluster-gap (12px), --x-cluster-justify, --x-cluster-align
  'x-cluster':{
    type:'statement',
    statement:`@components[d-flex,flex-wrap-wrap,align-items--x-cluster-align:center,justify-content--x-cluster-justify:flex-start,g--x-cluster-gap:12px]`
  },
  'x-cluster-end':{
    type:'statement',
    statement:`@components[margin-inline-start-auto]`
  },

  // <div class="x-center">…</div>                    vars: --x-center-max (960px), --x-center-gutter (16px)
  'x-center':{
    type:'statement',
    statement:`@components[box-sizing-content-box,max-inline-size--x-center-max:960px,margin-inline-auto,padding-inline--x-center-gutter:16px]`
  },

  // <div class="x-grid">…cards…</div>                vars: --x-grid-min (240px), --x-grid-gap (16px)
  // auto-fill keeps empty tracks (items keep their size); x-grid-fit uses auto-fit (items stretch).
  'x-grid':{
    type:'statement',
    statement:`@components[d-grid,g--x-grid-gap:16px,grid-template-columns(repeat(auto-fill,minmax(min(var(--x-grid-min,240px),100%),1fr)))]`
  },
  'x-grid-fit':{
    type:'statement',
    statement:`@components-[class]-grid-template-columns(repeat(auto-fit,minmax(min(var(--x-grid-min,240px),100%),1fr)))`
  },

  // <div class="x-switcher"><div>A</div><div>B</div><div>C</div></div>
  // Items sit in a row while the container is wider than the threshold, otherwise they stack.
  // vars: --x-switcher-threshold (640px), --x-switcher-gap (16px)
  'x-switcher':{
    type:'statement',
    statement:`
      @components[d-flex,flex-wrap-wrap,g--x-switcher-gap:16px]
      @components__all[flex-grow-1,flex-basis(calc((var(--x-switcher-threshold,640px)_-_100%)_*_999))]
    `
  },

  // <div class="x-sidebar"><aside>Sidebar</aside><main>Content</main></div>
  // vars: --x-sidebar-width (280px), --x-sidebar-content-min (60%), --x-sidebar-gap (24px)
  'x-sidebar':{
    type:'statement',
    statement:`
      @components[d-flex,flex-wrap-wrap,g--x-sidebar-gap:24px]
      @components__all--first-child[flex-grow-1,flex-basis--x-sidebar-width:280px]
      @components__all--last-child[flex-grow-999,flex-basis-0px,min-inline-size--x-sidebar-content-min:60%]
    `
  },
  // <div class="x-sidebar x-sidebar-right"><main>Content</main><aside>Sidebar</aside></div>
  'x-sidebar-right':{
    type:'statement',
    statement:`
      @components-[class]__all--first-child[flex-grow-999,flex-basis-0px,min-inline-size--x-sidebar-content-min:60%]
      @components-[class]__all--last-child[flex-grow-1,flex-basis--x-sidebar-width:280px,min-inline-size(auto)]
    `
  },

  // <section class="x-cover"><header>…</header><h1 class="x-cover-center">Hero</h1><footer>…</footer></section>
  // vars: --x-cover-min-height (100dvh), --x-cover-padding (16px), --x-cover-gap (16px)
  'x-cover':{
    type:'statement',
    statement:`@components[d-flex,flex-direction-column,box-sizing-border-box,mh--x-cover-min-height:100dvh,padding--x-cover-padding:16px,g--x-cover-gap:16px]`
  },
  'x-cover-center':{
    type:'statement',
    statement:`@components[margin-block-auto]`
  },

  // <div class="x-frame"><img src="…" alt=""></div>  vars: --x-frame-ratio (16/9)
  'x-frame':{
    type:'statement',
    statement:`
      @components[d-flex,jcc,aic,overflow-hidden,aspect-ratio--x-frame-ratio:16/9]
      @components__img[w-100%,h-100%,object-fit-cover]
      @components__video[w-100%,h-100%,object-fit-cover]
    `
  },

  // <div class="x-reel"><div>…</div><div>…</div>…</div>
  // vars: --x-reel-item-width (280px), --x-reel-gap (16px)
  'x-reel':{
    type:'statement',
    statement:`
      @components[d-flex,g--x-reel-gap:16px,overflow-x-auto,overscroll-behavior-inline-contain,scroll-snap-type-x-mandatory,padding-block-end-8px]
      @components__all[flex(0_0_var(--x-reel-item-width,280px)),scroll-snap-align-start]
    `
  },
};

export default layout;