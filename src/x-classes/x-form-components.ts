// AliasCSS form components
// ------------------------------------------------------------------
// Paste the entries into your prebuilt statements object.
//
// Design:
// - Resets live in @base, styles in @components, so any plain utility
//   class (unlayered) on the element always overrides them.
// - Everything is themeable through CSS variables with token fallbacks.
//   Set them once on :root (or a wrapper / dark-mode block) to re-theme
//   every control; set them on one element to change just that element.
//
// Shared variables (all optional):
//   --x-form-height            control height            (40px)
//   --x-form-radius            corner radius             (8px)
//   --x-form-font-size         input text size           (16px, avoids iOS zoom)
//   --x-form-bg                control background        (slateTheme1)
//   --x-form-color             text color                (slateTheme12)
//   --x-form-border-color      border                    (slateTheme7)
//   --x-form-border-hover-color                          (slateTheme8)
//   --x-form-placeholder-color                           (slateTheme9)
//   --x-form-accent-color      focus / checked / primary (accentRA1000, follows --accentColor)
//   --x-form-ring-color        focus ring                (accentRATheme400)
//   --x-form-error-color       invalid state             (redTheme11)
//   --x-form-error-ring-color                            (redTheme5)
//   --x-form-disabled-bg / --x-form-disabled-color      (slateTheme3 / slateTheme10)
//   --x-form-label-color / --x-form-hint-color          (slateTheme12 / slateTheme11)
// ------------------------------------------------------------------

const focusVisible =
  `@components--focus-visible[outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px]`;

// Shared text-field styles (x-input, x-textarea, x-select)
const field = `
  @base-all-unset
  @components[d-block,w-100%,h--x-form-height:40px,p-0px-12px,box-sizing-border-box,br--x-form-radius:8px,border-width-1px,border-style-solid,border-color--x-form-border-color:slateTheme7,bgc--x-form-bg:slateTheme1,c--x-form-color:slateTheme12,fs--x-form-font-size:16px,lh-1.5,cursor-text,transition-property-border-color__box-shadow,transition-duration-0.15s]
  --ring-width:3px
  @components--placeholder-c--x-form-placeholder-color:slateTheme9
  @components--enabled--hover-border-color--x-form-border-hover-color:slateTheme8
  @components--focus[border-color--x-form-accent-color:accentRA1000,ring--x-form-ring-color:accentRATheme400]
  @components--user-invalid-border-color--x-form-error-color:redTheme11
  @components-[aria-invalid=true]-border-color--x-form-error-color:redTheme11
  @components--user-invalid--focus-ring--x-form-error-ring-color:redTheme5
  @components-[aria-invalid=true]--focus-ring--x-form-error-ring-color:redTheme5
  @components--disabled[bgc--x-form-disabled-bg:slateTheme3,c--x-form-disabled-color:slateTheme10,cursor-not-allowed]
`;

// Shared checkbox / radio box styles
const choiceBox = `
  @base-[appearance-none,m-0]
  @components[d-inline-grid,place-content-center,flex-shrink-0,w--x-check-size:18px,h--x-check-size:18px,box-sizing-border-box,border-width-1px,border-style-solid,border-color--x-form-border-color:slateTheme7,bgc--x-form-bg:slateTheme1,cursor-pointer,transition-property-background-color__border-color,transition-duration-0.15s]
  @components--checked[bgc--x-form-accent-color:accentRA1000,border-color--x-form-accent-color:accentRA1000]
  ${focusVisible}
  @components--disabled[o-0.5,cursor-not-allowed]
`;

const formComponents = {

  // ---------------- Button ----------------
  // <button class="x-button">Save</button>
  // Variants: x-button-secondary, x-button-ghost, x-button-danger
  // Sizes:    x-button-sm, x-button-lg, x-button-icon
  'x-button':{
    type:'statement',
    statement:`
      @base-all-unset
      @components[d-inline-flex,aic,jcc,g-8px,box-sizing-border-box,h--x-form-height:40px,padding-inline--x-button-padding:16px,br--x-form-radius:8px,border-width-1px,border-style-solid,border-color--x-button-border-color:transparent,bgc--x-button-bg:accentRA1000,c--x-button-color:white,fs--x-button-font-size:15px,fw-600,lh-1,white-space-nowrap,user-select-none,cursor-pointer,transition-property-background-color__border-color__color__transform,transition-duration-0.15s]
      @components--enabled--hover-bgc--x-button-hover-bg:accentRA1100
      @components--enabled--active-tf-scale-0.98
      @components__svg-flex-shrink-0
      ${focusVisible}
      @components--disabled[o-0.5,cursor-not-allowed]
      @components-[aria-disabled=true][o-0.5,cursor-not-allowed,pointer-events-none]
    `
  },
  'x-button-secondary':{
    type:'statement',
    statement:`--x-button-bg:slateTheme1 --x-button-hover-bg:slateTheme3 --x-button-color:slateTheme12 --x-button-border-color:slateTheme7`
  },
  'x-button-ghost':{
    type:'statement',
    statement:`--x-button-bg:transparent --x-button-hover-bg:slateTheme3 --x-button-color:slateTheme12 --x-button-border-color:transparent`
  },
  'x-button-danger':{
    type:'statement',
    statement:`--x-button-bg:redTheme9 --x-button-hover-bg:redTheme10 --x-button-color:white --x-button-border-color:transparent`
  },
  'x-button-sm':{
    type:'statement',
    statement:`--x-form-height:32px --x-button-padding:12px --x-button-font-size:14px`
  },
  'x-button-lg':{
    type:'statement',
    statement:`--x-form-height:48px --x-button-padding:20px --x-button-font-size:16px`
  },
  'x-button-icon':{
    // square icon-only button: <button class="x-button x-button-icon" aria-label="Close">…</button>
    type:'statement',
    statement:`--x-button-padding:0px @components-[class][padding-inline-0,w--x-form-height:40px,flex-shrink-0]`
  },

  // ---------------- Text fields ----------------
  // <input class="x-input" type="email">
  'x-input':{
    type:'statement',
    statement: field
  },

  // <textarea class="x-textarea"></textarea>
  'x-textarea':{
    type:'statement',
    statement:`
      ${field}
      @components[h-auto,mh--x-textarea-min-height:96px,p-10px-12px,resize-vertical]
    `
  },

  // <select class="x-select">…</select>
  'x-select':{
    type:'statement',
    statement:`
      ${field}
      @components[d-flex,aic,cursor-pointer,padding-right-36px,background-repeat-no-repeat]
      @components-background-image(linear-gradient(45deg,transparent_50%,currentColor_50%),linear-gradient(135deg,currentColor_50%,transparent_50%))
      @components-background-position(calc(100%_-_19px)_50%,calc(100%_-_14px)_50%)
      @components-background-size(5px_5px,5px_5px)
    `
  },

  // ---------------- Checkbox / radio / switch ----------------
  // <input type="checkbox" class="x-checkbox">
  'x-checkbox':{
    type:'statement',
    statement:`
      ${choiceBox}
      @components-br--x-check-radius:4px
      @components--before[cont,w(calc(var(--x-check-size,18px)*0.6)),h(calc(var(--x-check-size,18px)*0.6)),bgc--x-check-mark-color:white,clip-path(polygon(14%_44%,0_65%,50%_100%,100%_16%,80%_0%,43%_62%)),tf-scale-0,transition-property-transform,transition-duration-0.15s]
      @components--checked--before-tf-scale-1
      @components--indeterminate[bgc--x-form-accent-color:accentRA1000,border-color--x-form-accent-color:accentRA1000]
      @components--indeterminate--before[tf-scale-1,clip-path(inset(40%_0))]
    `
  },

  // <input type="radio" class="x-radio">
  'x-radio':{
    type:'statement',
    statement:`
      ${choiceBox}
      @components-br-50%
      @components--before[cont,w(calc(var(--x-check-size,18px)*0.45)),h(calc(var(--x-check-size,18px)*0.45)),br-50%,bgc--x-check-mark-color:white,tf-scale-0,transition-property-transform,transition-duration-0.15s]
      @components--checked--before-tf-scale-1
    `
  },

  // <input type="checkbox" role="switch" class="x-switch">
  'x-switch':{
    type:'statement',
    statement:`
      @base-[appearance-none,m-0]
      @components[position-relative,d-inline-block,flex-shrink-0,w--x-switch-width:36px,h--x-switch-height:20px,box-sizing-border-box,br-999px,bgc--x-switch-bg:slateTheme6,cursor-pointer,transition-property-background-color,transition-duration-0.2s]
      @components--before[cont,position-absolute,t-2px,l-2px,w(calc(var(--x-switch-height,20px)_-_4px)),h(calc(var(--x-switch-height,20px)_-_4px)),br-50%,bgc--x-switch-thumb-color:white,bxs-0px-1px-2px-black/0.2,transition-property-transform,transition-duration-0.2s]
      @components--checked-bgc--x-form-accent-color:accentRA1000
      @components--checked--before-transform(translateX(calc(var(--x-switch-width,36px)_-_var(--x-switch-height,20px))))
      ${focusVisible}
      @components--disabled[o-0.5,cursor-not-allowed]
    `
  },

  // ---------------- Layout helpers ----------------
  // <div class="x-field">
  //   <label class="x-label" for="email">Email</label>
  //   <input class="x-input" id="email">
  //   <p class="x-hint">We'll never share it.</p>
  // </div>
  'x-field':{
    type:'statement',
    statement:`@components[d-flex,flex-direction-column,g-6px]`
  },
  'x-label':{
    type:'statement',
    statement:`@components[fs-14px,fw-500,lh-20px,c--x-form-label-color:slateTheme12]`
  },
  'x-hint':{
    type:'statement',
    statement:`@components[m-0,fs-13px,lh-18px,c--x-form-hint-color:slateTheme11]`
  },
  'x-error-text':{
    type:'statement',
    statement:`@components[m-0,fs-13px,lh-18px,c--x-form-error-color:redTheme11]`
  },

  // Label wrapping a checkbox / radio / switch:
  // <label class="x-choice"><input type="checkbox" class="x-checkbox"> Remember me</label>
  'x-choice':{
    type:'statement',
    statement:`
      @components[d-inline-flex,aic,g-8px,fs-14px,lh-20px,c--x-form-color:slateTheme12,cursor-pointer]
      @components--has(_input--disabled)[o-0.5,cursor-not-allowed]
    `
  },
};

export default formComponents;