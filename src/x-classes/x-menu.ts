// ------------------------------------------------------------------
// x-menu: menu button whose three bars fold into an X.
//
//   <button class="x-menu" aria-label="Menu" aria-expanded="false" aria-controls="site-nav"></button>
//
// Open state: aria-expanded="true" (recommended, it is also what screen readers read)
// or the class x-menu-open when the button is not a toggle you control with ARIA.
//
// Animation: closed → open, the outer bars slide to the middle, the middle bar shrinks,
// then the outer bars rotate. Open → closed plays it in reverse.
//
// Sizes:    x-menu-sm (32px), x-menu (40px), x-menu-lg (48px)
// Options:  x-menu-bold (3px bars), x-menu-plain (no hover background)
//
// vars: --x-menu-size (40px)          button width/height (tap target)
//       --x-menu-icon-width (20px)    bar length
//       --x-menu-bar (2px)            bar thickness
//       --x-menu-gap (6px)            distance from the middle bar to the outer bars
//       --x-menu-radius (8px)         button corner radius
//       --x-menu-color (slateTheme12) bars follow this text color
//       --x-menu-bg (transparent), --x-menu-hover-bg (slateTheme3)
//       --x-menu-duration (0.15s)     length of each of the two animation steps
// ------------------------------------------------------------------

const dur = `var(--x-menu-duration,0.15s)`;

// Open-state rules, shared by [aria-expanded=true] and .x-menu-open
const openState = (sel: string) => `
      @components-${sel}[background-size(0_var(--x-menu-bar,2px)),transition-delay-0s]
      @components-${sel}--before[translate(0_0),rotate(45deg),transition-delay(0s,${dur})]
      @components-${sel}--after[translate(0_0),rotate(-45deg),transition-delay(0s,${dur})]`;

const bar = `cont,position-absolute,inset-0,m-auto,w--x-menu-icon-width:20px,h--x-menu-bar:2px,br-999px,bgc-currentColor,transition-property-translate__rotate,transition-duration--x-menu-duration:0.15s,transition-delay(${dur},0s)`;

const menuComponents = {
  'x-menu':{
    type:'statement',
    statement:`
      --x-menu-shift:(calc(var(--x-menu-gap,6px)_*_-1))
      @base-all-unset
      @components[position-relative,d-inline-block,flex-shrink-0,w--x-menu-size:40px,h--x-menu-size:40px,box-sizing-border-box,br--x-menu-radius:8px,c--x-menu-color:slateTheme12,bgc--x-menu-bg:transparent,background-image(linear-gradient(currentColor,currentColor)),background-size(var(--x-menu-icon-width,20px)_var(--x-menu-bar,2px)),background-position-center,background-repeat-no-repeat,cursor-pointer,user-select-none,transition-property-background-color__background-size,transition-duration--x-menu-duration:0.15s,transition-delay(0s,${dur})]
      @components--before[${bar},translate(0_var(--x-menu-shift))]
      @components--after[${bar},translate(0_var(--x-menu-gap,6px))]
      @components--hover-bgc--x-menu-hover-bg:slateTheme3
      @components--focus-visible[outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px]
      @components--disabled[o-0.5,cursor-not-allowed]
      ${openState('[aria-expanded=true]')}
      ${openState('[class~=x-menu-open]')}
      @motion-reduce[transition-duration-0s,transition-delay-0s]
      @motion-reduce--before[transition-duration-0s,transition-delay-0s]
      @motion-reduce--after[transition-duration-0s,transition-delay-0s]
    `
  },
  'x-menu-sm':{    type:'statement', statement:`--x-menu-size:32px --x-menu-icon-width:16px --x-menu-gap:5px --x-menu-radius:6px` },
  'x-menu-lg':{    type:'statement', statement:`--x-menu-size:48px --x-menu-icon-width:24px --x-menu-gap:7px --x-menu-radius:10px` },
  'x-menu-bold':{  type:'statement', statement:`--x-menu-bar:3px` },
  'x-menu-plain':{ type:'statement', statement:`--x-menu-hover-bg:transparent` },
};

export default menuComponents;