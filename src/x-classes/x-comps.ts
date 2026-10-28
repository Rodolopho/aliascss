// AliasCSS components: input group, range, file, progress, spinner, skeleton, avatar
// ------------------------------------------------------------------
// Same conventions as before: @components layer, --x-* variables with
// token fallbacks, plain utilities override everything.
//
// Browser-specific pseudo-elements (range thumb/track, progress bar) are not in
// the pseudo map, so they use the raw selector escape @(…). Each one is its own
// rule on purpose: an unknown vendor pseudo-element invalidates a whole rule.
//
// Animations use small `raw` entries for @keyframes. A statement that includes
// the raw key (e.g. x-keyframes-spin) emits the @keyframes once with the class.
// ------------------------------------------------------------------

const moreComponents = {

  // ---------------- Keyframes (raw) ----------------
  'x-keyframes-spin':{
    type:'raw',
    statement:`@keyframes x-spin{to{transform:rotate(360deg)}}`
  },
  'x-keyframes-shimmer':{
    type:'raw',
    statement:`@keyframes x-shimmer{from{background-position:120% 0}to{background-position:-20% 0}}`
  },
  'x-keyframes-progress':{
    type:'raw',
    statement:`@keyframes x-progress{from{background-position:-70% 0}to{background-position:170% 0}}`
  },

  // ================================================================
  // INPUT GROUP
  // <div class="x-input-group">
  //   <span class="x-input-addon">https://</span>
  //   <input class="x-input" placeholder="example.com">
  //   <button class="x-button x-button-secondary">Copy</button>
  // </div>
  // Any mix of addons, inputs, selects and buttons; corners and borders join automatically.
  // ================================================================
  'x-input-group':{
    type:'statement',
    statement:`
      @components[d-flex,align-items-stretch,w-100%]
      @components__all--not(--first-child)[margin-left--1px,border-top-left-radius-0px,border-bottom-left-radius-0px]
      @components__all--not(--last-child)[border-top-right-radius-0px,border-bottom-right-radius-0px]
      @components__all--focus[position-relative,zi-1]
      @components__all--focus-visible[position-relative,zi-1]
      @components__input[flex(1_1_0%),w-auto,mw-0px]
      @components__select[flex(1_1_0%),w-auto,mw-0px]
    `
  },
  // vars: --x-form-addon-bg (slateTheme2), --x-form-addon-color (slateTheme11)
  'x-input-addon':{
    type:'statement',
    statement:`@components[d-flex,aic,flex-shrink-0,padding-inline-12px,h--x-form-height:40px,box-sizing-border-box,fs-14px,white-space-nowrap,bgc--x-form-addon-bg:slateTheme2,c--x-form-addon-color:slateTheme11,border-width-1px,border-style-solid,border-color--x-form-border-color:slateTheme7,br--x-form-radius:8px]`
  },

  // ================================================================
  // RANGE
  // <input type="range" class="x-range" min="0" max="100" value="40">
  // Filled part of the track: Firefox draws it natively; for Chrome/Safari set
  // --x-range-fill (e.g. "40%") from JavaScript on input (see the test page).
  // vars: --x-range-track-height (6px), --x-range-thumb-size (18px),
  //       --x-range-track-bg, --x-form-accent-color, --x-range-fill (0%)
  // ================================================================
  'x-range':{
    type:'statement',
    statement:`
      --x-range-fill-color:--x-form-accent-color:accentRA1000
      --x-range-track-color:--x-range-track-bg:slateTheme5
      --x-range-ring-color:--x-form-ring-color:accentRATheme400
      @base-[appearance-none,m-0]
      @components[d-block,w-100%,h--x-range-thumb-size:18px,bgc-transparent,cursor-pointer]
      @components--webkit-slider-runnable-track[h--x-range-track-height:6px,br-999px,background(linear-gradient(var(--x-range-fill-color),var(--x-range-fill-color))_0_/_var(--x-range-fill,0%)_100%_no-repeat,var(--x-range-track-color))]
      @components--moz-range-track[h--x-range-track-height:6px,br-999px,bgc--x-range-track-bg:slateTheme5]
      @components--moz-range-progress[h--x-range-track-height:6px,br-999px,bgc--x-form-accent-color:accentRA1000]
      @components--webkit-slider-thumb[appearance-none,w--x-range-thumb-size:18px,h--x-range-thumb-size:18px,box-sizing-border-box,br-50%,bgc-white,border-width-2px,border-style-solid,border-color--x-form-accent-color:accentRA1000,box-shadow(0_1px_2px_rgb(16_24_40_/_0.2)),margin-top(calc((var(--x-range-track-height,6px)_-_var(--x-range-thumb-size,18px))_/_2))]
      @components--moz-range-thumb[w--x-range-thumb-size:18px,h--x-range-thumb-size:18px,box-sizing-border-box,br-50%,bgc-white,border-width-2px,border-style-solid,border-color--x-form-accent-color:accentRA1000,box-shadow(0_1px_2px_rgb(16_24_40_/_0.2))]
      @components--focus-visible--webkit-slider-thumb-box-shadow(0_0_0_4px_var(--x-range-ring-color))
      @components--focus-visible--moz-range-thumb-box-shadow(0_0_0_4px_var(--x-range-ring-color))
      @components--focus-visible-outline-none
      @components--disabled[o-0.5,cursor-not-allowed]
    `
  },

  // ================================================================
  // FILE INPUT
  // <input type="file" class="x-file">
  // vars: --x-file-hover-bg (slateTheme3) + the shared --x-form-* variables
  // ================================================================
  'x-file':{
    type:'statement',
    statement:`
      @components[d-block,w-100%,fs-14px,lh-20px,c--x-form-hint-color:slateTheme11,cursor-pointer]
      @components--file-selector-button[m-0px-12px-0px-0px,h-36px,padding-inline-14px,box-sizing-border-box,br--x-form-radius:8px,border-width-1px,border-style-solid,border-color--x-form-border-color:slateTheme7,bgc--x-form-bg:slateTheme1,c--x-form-color:slateTheme12,ff-inherit,fs-14px,fw-600,cursor-pointer,transition-property-background-color,transition-duration-0.15s]
      @components--hover--file-selector-button-bgc--x-file-hover-bg:slateTheme3
      @components--focus-visible[outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px,br--x-form-radius:8px]
      @components--disabled[o-0.5,cursor-not-allowed]
    `
  },

  // ================================================================
  // PROGRESS (native <progress>)
  // <progress class="x-progress" value="60" max="100"></progress>
  // <progress class="x-progress"></progress>     (no value = indeterminate, animated)
  // vars: --x-progress-height (8px), --x-progress-track-bg (slateTheme5), --x-form-accent-color
  // ================================================================
  'x-progress':{
    type:'statement',
    statement:`
      x-keyframes-progress
      --x-progress-fill-color:--x-form-accent-color:accentRA1000
      --x-progress-track-color:--x-progress-track-bg:slateTheme5
      @base-[appearance-none,border-width-0px]
      @components[d-block,w-100%,h--x-progress-height:8px,br-999px,overflow-hidden,bgc--x-progress-track-bg:slateTheme5,c--x-form-accent-color:accentRA1000]
      @components--webkit-progress-bar[bgc--x-progress-track-bg:slateTheme5,br-999px]
      @components--webkit-progress-value[bgc--x-form-accent-color:accentRA1000,br-999px,transition-property-width,transition-duration-0.3s]
      @components--moz-progress-bar[bgc--x-form-accent-color:accentRA1000,br-999px]
      @components--indeterminate[background(linear-gradient(90deg,transparent,var(--x-progress-fill-color),transparent)_var(--x-progress-track-color)),background-size(40%_100%),background-repeat-no-repeat,animation-name-x-progress,animation-duration-1.2s,animation-timing-function-ease-in-out,animation-iteration-count-infinite]
      @components--indeterminate--webkit-progress-bar-bgc-transparent
      @components--indeterminate--moz-progress-bar-bgc-transparent
      @motion-reduce--indeterminate-animation-duration-3s
    `
  },

  // ================================================================
  // SPINNER
  // <span class="x-spinner" role="status" aria-label="Loading"></span>
  // Color follows currentColor (use c-* utilities). Sizes: x-spinner-sm, x-spinner-lg
  // vars: --x-spinner-size (20px), --x-spinner-width (2px)
  // ================================================================
  'x-spinner':{
    type:'statement',
    statement:`
      x-keyframes-spin
      @components[d-inline-block,flex-shrink-0,w--x-spinner-size:20px,h--x-spinner-size:20px,box-sizing-border-box,br-50%,border-width--x-spinner-width:2px,border-style-solid,border-color(color-mix(in_srgb,currentColor_20%,transparent)),border-top-color-currentColor,vertical-align-middle,animation-name-x-spin,animation-duration-0.75s,animation-timing-function-linear,animation-iteration-count-infinite]
      @motion-reduce-animation-duration-1.5s
    `
  },
  'x-spinner-sm':{ type:'statement', statement:`--x-spinner-size:14px --x-spinner-width:2px` },
  'x-spinner-lg':{ type:'statement', statement:`--x-spinner-size:32px --x-spinner-width:3px` },

  // ================================================================
  // SKELETON
  // <div class="x-skeleton w-100% h-160px"></div>       block (size it with utilities)
  // <div class="x-skeleton x-skeleton-text w-60%"></div> text line
  // <div class="x-skeleton x-skeleton-circle w-40px"></div>
  // vars: --x-skeleton-bg (slateTheme4), --x-skeleton-highlight, --x-skeleton-radius (6px)
  // ================================================================
  'x-skeleton':{
    type:'statement',
    statement:`
      x-keyframes-shimmer
      @components[d-block,br--x-skeleton-radius:6px,bgc--x-skeleton-bg:slateTheme4,background-image(linear-gradient(90deg,transparent,var(--x-skeleton-highlight,light-dark(rgb(255_255_255_/_0.6),rgb(255_255_255_/_0.06))),transparent)),background-size(200%_100%),background-repeat-no-repeat,animation-name-x-shimmer,animation-duration-1.4s,animation-timing-function-ease-in-out,animation-iteration-count-infinite]
      @motion-reduce-animation-name-none
    `
  },
  'x-skeleton-text':{
    type:'statement',
    statement:`@components-[class][h-0.8em,margin-block-0.3em,br-4px]`
  },
  'x-skeleton-circle':{
    type:'statement',
    statement:`@components-[class][br-50%,aspect-ratio-1/1,flex-shrink-0]`
  },

  // ================================================================
  // AVATAR
  // <span class="x-avatar"><img src="…" alt="Asha Rao"></span>
  // <span class="x-avatar" aria-label="Asha Rao">AR</span>     (initials)
  // Sizes: x-avatar-xs, -sm, -lg, -xl   Shape: x-avatar-square
  // vars: --x-avatar-size (40px), --x-avatar-radius (50%), --x-avatar-bg, --x-avatar-color
  //
  // <div class="x-avatar-group"> …avatars… </div>   overlapping stack
  // vars: --x-avatar-ring-color (slateTheme1, match your page background), --x-avatar-overlap (10px, how much avatars overlap)
  // ================================================================
  'x-avatar':{
    type:'statement',
    statement:`
      @components[d-inline-flex,aic,jcc,flex-shrink-0,w--x-avatar-size:40px,h--x-avatar-size:40px,box-sizing-border-box,br--x-avatar-radius:50%,overflow-hidden,bgc--x-avatar-bg:slateTheme3,c--x-avatar-color:slateTheme11,fs(calc(var(--x-avatar-size,40px)_*_0.38)),fw-600,lh-1,text-transform-uppercase,user-select-none,vertical-align-middle]
      @components__img[d-block,w-100%,h-100%,object-fit-cover]
    `
  },
  'x-avatar-xs':{     type:'statement', statement:`--x-avatar-size:24px` },
  'x-avatar-sm':{     type:'statement', statement:`--x-avatar-size:32px` },
  'x-avatar-lg':{     type:'statement', statement:`--x-avatar-size:48px` },
  'x-avatar-xl':{     type:'statement', statement:`--x-avatar-size:64px` },
  'x-avatar-square':{ type:'statement', statement:`--x-avatar-radius:25%` },

  'x-avatar-group':{
    type:'statement',
    statement:`
      --x-avatar-group-ring-color:--x-avatar-ring-color:slateTheme1
      @components[d-inline-flex,aic]
      @components__all[box-shadow(0_0_0_2px_var(--x-avatar-group-ring-color))]
      @components__all--not(--first-child)-margin-inline-start(calc(var(--x-avatar-overlap,10px)*-1))
    `
  },
};

export default moreComponents;