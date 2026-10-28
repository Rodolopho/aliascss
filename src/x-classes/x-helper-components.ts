// ------------------------------------------------------------------
// x-absolute: absolutely positioned panels that slide in from an edge.
//
//   <div class="position-relative overflow-hidden">      parent clips the panel
//     <aside class="x-absolute-left" data-absolute-hide>…</aside>
//   </div>
//
// Hide: add the class x-absolute-hide or the attribute data-absolute-hide;
// remove it to slide the panel in. Hidden panels are also visibility:hidden,
// so they can't be focused, clicked or read by screen readers.
//
// vars: --x-absolute-duration (0.35s)
//       --x-absolute-from      off-screen position, set by each edge class
// ------------------------------------------------------------------
const slide = `
  @components[position-absolute,transition-property-translate__visibility,transition-duration--x-absolute-duration:0.35s,transition-timing-function(cubic-bezier(0.16,1,0.3,1))]
  @components-[class~=x-absolute-hide][translate(var(--x-absolute-from)),visibility-hidden]
  @components-[data-absolute-hide][translate(var(--x-absolute-from)),visibility-hidden]
  @motion-reduce-transition-duration-0s
`;

const absoluteComponents = {
  // Fill the nearest positioned parent
  'x-absolute-0':{
    type:'statement',
    statement:`@components[position-absolute,inset-0]`
  },
  'x-absolute-top':{
    type:'statement',
    statement:`--x-absolute-from:(0_-100%) ${slide} @components[t-0,l-0,r-0]`
  },
  'x-absolute-bottom':{
    type:'statement',
    statement:`--x-absolute-from:(0_100%) ${slide} @components[btm-0,l-0,r-0]`
  },
  'x-absolute-left':{
    type:'statement',
    statement:`--x-absolute-from:(-100%_0) ${slide} @components[t-0,btm-0,l-0]`
  },
  'x-absolute-right':{
    type:'statement',
    statement:`--x-absolute-from:(100%_0) ${slide} @components[t-0,btm-0,r-0]`
  },

  // ------------------------------------------------------------------
  // Dividers
  //   <hr class="x-divider">
  //   <div class="x-divider-vertical"></div>                 inside a flex row
  //   <div class="x-divider-text" role="separator">or</div>
  //   <div class="x-divider-text x-divider-text-start">Section</div>
  //
  // vars: --x-divider-color (slateTheme6), --x-divider-width (1px),
  //       --x-divider-style (solid), --x-divider-space (16px, margin around it)
  // ------------------------------------------------------------------
  'x-divider':{
    type:'statement',
    statement:`
      @base-[b-0,m-0]
      @components[d-block,h-0,box-sizing-border-box,margin-block--x-divider-space:16px,border-top-width--x-divider-width:1px,border-top-style--x-divider-style:solid,border-top-color--x-divider-color:slateTheme6]
    `
  },
  'x-divider-vertical':{
    type:'statement',
    statement:`
      @base-[b-0,m-0]
      @components[align-self-stretch,flex-shrink-0,w-0,margin-inline--x-divider-space:16px,border-inline-start-width--x-divider-width:1px,border-inline-start-style--x-divider-style:solid,border-inline-start-color--x-divider-color:slateTheme6]
    `
  },
  'x-divider-text':{
    type:'statement',
    statement:`
      @components[d-flex,aic,g--x-divider-gap:12px,margin-block--x-divider-space:16px,fs-14px,c--x-divider-text-color:slateTheme11,white-space-nowrap]
      @components--before[cont,flex-grow--x-divider-before:1,h--x-divider-width:1px,bgc--x-divider-color:slateTheme6]
      @components--after[cont,flex-grow--x-divider-after:1,h--x-divider-width:1px,bgc--x-divider-color:slateTheme6]
    `
  },
  // Label near the start or end instead of centered
  'x-divider-text-start':{ type:'statement', statement:`--x-divider-before:(0) --x-divider-gap:12px @components--before-w-24px` },
  'x-divider-text-end':{   type:'statement', statement:`--x-divider-after:(0) @components--after-w-24px` },

//   Other Helper
 'x-arrow':{
  type:'statement',
  statement:`
    @components[d-inline-block,flex-shrink-0,vertical-align-middle,w--x-arrow-size:0.5em,h--x-arrow-size:0.5em,box-sizing-border-box,border-style-solid,border-color--x-arrow-color:currentColor,border-width(0_var(--x-arrow-width,2px)_var(--x-arrow-width,2px)_0),rotate(var(--x-arrow-rotate,45deg)),translate(var(--x-arrow-shift,0_-25%)),transition-property-rotate__translate,transition-duration--x-arrow-duration:0.2s,pointer-events-none]
    @motion-reduce-transition-duration-0s
  `
    },
  'x-arrow-down':{  type:'statement', statement:`--x-arrow-rotate:(45deg) --x-arrow-shift:(0_-25%)` },
  'x-arrow-up':{    type:'statement', statement:`--x-arrow-rotate:(-135deg) --x-arrow-shift:(0_25%)` },
  'x-arrow-right':{ type:'statement', statement:`--x-arrow-rotate:(-45deg) --x-arrow-shift:(-25%_0)` },
  'x-arrow-left':{  type:'statement', statement:`--x-arrow-rotate:(135deg) --x-arrow-shift:(25%_0)` },
};
export default absoluteComponents;