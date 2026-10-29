// AliasCSS components: card, badge, alert, dialog, accordion
// ------------------------------------------------------------------
// Same conventions as the form and table components:
// - styles live in @components, so plain utilities always override them
// - everything is themeable through --x-* variables with token fallbacks
// - variants mostly just set variables, so they combine freely
// ------------------------------------------------------------------

const components = {

  // ================================================================
  // CARD
  // <article class="x-card">
  //   <img class="x-card-media" src="…" alt="">
  //   <header class="x-card-header">
  //     <div><h3 class="x-card-title">Title</h3><p class="x-card-description">Subtitle</p></div>
  //   </header>
  //   <div class="x-card-body">…</div>
  //   <footer class="x-card-footer">…buttons…</footer>
  // </article>
  // Variants: x-card-elevated, x-card-flat, x-card-interactive
  // Vars: --x-card-bg, --x-card-color, --x-card-border-color, --x-card-divider-color,
  //       --x-card-radius, --x-card-padding (as (20px) or (16px_20px)), --x-card-shadow
  // ================================================================
  'x-card':{
    type:'statement',
    statement:`
      @components[d-flex,flex-direction-column,box-sizing-border-box,overflow-hidden,bgc--x-card-bg:slateTheme1,c--x-card-color:slateTheme12,border-width-1px,border-style-solid,border-color--x-card-border-color:slateTheme6,br--x-card-radius:12px,box-shadow(var(--x-card-shadow,none))]
    `
  },
  'x-card-header':{
    type:'statement',
    statement:`@components[d-flex,aifs,jcsb,g-12px,padding(var(--x-card-padding,20px)),border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-card-divider-color:slateTheme6]`
  },
  'x-card-body':{
    type:'statement',
    statement:`@components[padding(var(--x-card-padding,20px)),flex-grow-1]`
  },
  'x-card-footer':{
    type:'statement',
    statement:`@components[d-flex,aic,jc-flex-end,g-8px,padding(var(--x-card-padding,20px)),border-top-width-1px,border-top-style-solid,border-top-color--x-card-divider-color:slateTheme6]`
  },
  'x-card-media':{
    type:'statement',
    statement:`@components[d-block,w-100%,object-fit-cover,aspect-ratio--x-card-media-ratio:16/9]`
  },
  'x-card-title':{
    type:'statement',
    statement:`@components[m-0,fs-16px,fw-600,lh-24px]`
  },
  'x-card-description':{
    type:'statement',
    statement:`@components[m-0,fs-14px,lh-20px,c--x-card-muted-color:slateTheme11]`
  },

  'x-card-elevated':{
    type:'statement',
    statement:`--x-card-border-color:(light-dark(transparent,rgb(255_255_255_/_0.08))) --x-card-shadow:(0_1px_3px_rgb(16_24_40_/_0.1),0_1px_2px_rgb(16_24_40_/_0.06))`
  },
  'x-card-flat':{
    type:'statement',
    statement:`--x-card-border-color:transparent --x-card-bg:slateTheme3`
  },
  // Whole card is clickable (e.g. contains a stretched link)
  'x-card-interactive':{
    type:'statement',
    statement:`
      @components[cursor-pointer,transition-property-transform__box-shadow__border-color,transition-duration-0.2s]
      @components--hover[tf-translateY--2px,border-color--x-card-hover-border-color:slateTheme8,box-shadow(0_12px_24px_-6px_rgb(16_24_40_/_0.12))]
      @components--focus-within[outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px]
      @motion-reduce--hover-tf-none
    `
  },

  // ================================================================
  // BADGE
  // <span class="x-badge x-badge-success x-badge-dot">Active</span>
  // Colors:  x-badge-primary, -success, -warning, -error, -info (default is neutral gray)
  // Options: x-badge-dot (status dot), x-badge-sm, x-badge-lg, x-badge-square
  // Vars: --x-badge-bg, --x-badge-color, --x-badge-border-color, --x-badge-height, --x-badge-radius
  // ================================================================
  'x-badge':{
    type:'statement',
    statement:`@components[d-inline-flex,aic,g-6px,h--x-badge-height:22px,padding-inline--x-badge-padding:8px,box-sizing-border-box,br--x-badge-radius:999px,fs--x-badge-font-size:12px,fw-500,lh-1,white-space-nowrap,vertical-align-middle,bgc--x-badge-bg:slateTheme3,c--x-badge-color:slateTheme11,border-width-1px,border-style-solid,border-color--x-badge-border-color:slateTheme6]`
  },
  'x-badge-primary':{ type:'statement', statement:`--x-badge-bg:accentRATheme200 --x-badge-color:accentRATheme1200 --x-badge-border-color:accentRATheme400` },
  'x-badge-success':{ type:'statement', statement:`--x-badge-bg:greenTheme3 --x-badge-color:greenTheme11 --x-badge-border-color:greenTheme6` },
  'x-badge-warning':{ type:'statement', statement:`--x-badge-bg:amberTheme3 --x-badge-color:amberTheme11 --x-badge-border-color:amberTheme6` },
  'x-badge-error':{   type:'statement', statement:`--x-badge-bg:redTheme3 --x-badge-color:redTheme11 --x-badge-border-color:redTheme6` },
  'x-badge-info':{    type:'statement', statement:`--x-badge-bg:blueTheme3 --x-badge-color:blueTheme11 --x-badge-border-color:blueTheme6` },
  'x-badge-dot':{
    type:'statement',
    statement:`@components--before[cont,flex-shrink-0,w-6px,h-6px,br-50%,bgc-currentColor]`
  },
  'x-badge-sm':{     type:'statement', statement:`--x-badge-height:18px --x-badge-padding:6px --x-badge-font-size:11px` },
  'x-badge-lg':{     type:'statement', statement:`--x-badge-height:26px --x-badge-padding:10px --x-badge-font-size:14px` },
  'x-badge-square':{ type:'statement', statement:`--x-badge-radius:6px` },

  // ================================================================
  // ALERT
  // <div class="x-alert x-alert-warning" role="alert">
  //   <svg …></svg>                         (optional icon)
  //   <div>
  //     <p class="x-alert-title">Heads up</p>
  //     <p>Message text.</p>
  //   </div>
  // </div>
  // Colors:  x-alert-info, -success, -warning, -error (default is neutral)
  // Options: x-alert-accent (thick left border)
  // Vars: --x-alert-bg, --x-alert-color, --x-alert-border-color, --x-alert-icon-color, --x-alert-radius
  // ================================================================
  'x-alert':{
    type:'statement',
    statement:`
      @components[d-flex,aifs,g-12px,p-14px-16px,box-sizing-border-box,br--x-alert-radius:10px,fs-14px,lh-20px,bgc--x-alert-bg:slateTheme2,c--x-alert-color:slateTheme11,border-width-1px,border-style-solid,border-color--x-alert-border-color:slateTheme6]
      @components_svg[flex-shrink-0,w-20px,h-20px,c--x-alert-icon-color:slateTheme9]
      @components_p-m-0
    `
  },
  'x-alert-title':{
    type:'statement',
    statement:`@components[fw-600,margin-bottom-2px]`
  },
  'x-alert-info':{    type:'statement', statement:`--x-alert-bg:blueTheme2 --x-alert-color:blueTheme11 --x-alert-border-color:blueTheme6 --x-alert-icon-color:blueTheme9` },
  'x-alert-success':{ type:'statement', statement:`--x-alert-bg:greenTheme2 --x-alert-color:greenTheme11 --x-alert-border-color:greenTheme6 --x-alert-icon-color:greenTheme9` },
  'x-alert-warning':{ type:'statement', statement:`--x-alert-bg:amberTheme2 --x-alert-color:amberTheme11 --x-alert-border-color:amberTheme6 --x-alert-icon-color:amberTheme9` },
  'x-alert-error':{   type:'statement', statement:`--x-alert-bg:redTheme2 --x-alert-color:redTheme11 --x-alert-border-color:redTheme6 --x-alert-icon-color:redTheme9` },
  'x-alert-accent':{
    type:'statement',
    statement:`@components-[class][border-left-width-4px,border-left-color--x-alert-icon-color:slateTheme9]`
  },

  // ================================================================
  // DIALOG (native <dialog>)
  // <dialog class="x-dialog" id="confirm">
  //   <header class="x-dialog-header">
  //     <h2 class="x-dialog-title">Delete project?</h2>
  //     <form method="dialog"><button class="x-button x-button-ghost x-button-icon x-button-sm" aria-label="Close">✕</button></form>
  //   </header>
  //   <div class="x-dialog-body">…</div>
  //   <footer class="x-dialog-footer">
  //     <form method="dialog"><button class="x-button x-button-secondary">Cancel</button></form>
  //     <button class="x-button x-button-danger">Delete</button>
  //   </footer>
  // </dialog>
  // Open: dialog.showModal()   (or <button commandfor="confirm" command="show-modal"> in supporting browsers)
  // Close: any <form method="dialog"> button, Esc, or dialog.close()
  // Variants: x-dialog-sheet (slides in from the right), x-dialog-sm, x-dialog-lg
  // Vars: --x-dialog-width, --x-dialog-padding, --x-dialog-radius, --x-dialog-bg, --x-dialog-color,
  //       --x-dialog-border-color, --x-dialog-backdrop-bg, --x-dialog-from (closed transform)
  // ================================================================
  'x-dialog':{
    type:'statement',
    statement:`
      @components[w--x-dialog-width:480px,xw(calc(100vw_-_32px)),xh(calc(100dvh_-_32px)),p-0,box-sizing-border-box,overflow-auto,bgc--x-dialog-bg:slateTheme1,c--x-dialog-color:slateTheme12,border-width-1px,border-style-solid,border-color--x-dialog-border-color:slateTheme6,br--x-dialog-radius:16px,box-shadow(0_24px_48px_-12px_rgb(16_24_40_/_0.18))]
      @components[o-0,transform(var(--x-dialog-from,scale(0.96))),transition-property-opacity__transform__display__overlay,transition-duration-0.2s,transition-timing-function-ease-out,transition-behavior-allow-discrete]
      @components-[open][o-1,tf-none]
      @[components,starting-style]-[open][o-0,transform(var(--x-dialog-from,scale(0.96)))]
      @components--backdrop[bgc--x-dialog-backdrop-bg:blackA7,bf-blur-2px,o-0,transition-property-opacity__display__overlay,transition-duration-0.2s,transition-behavior-allow-discrete]
      @components-[open]--backdrop-o-1
      @[components,starting-style]-[open]--backdrop-o-0
      @motion-reduce[transition-duration-0s,--backdrop-transition-duration-0s]
    `
  },
  'x-dialog-header':{
    type:'statement',
    statement:`@components[d-flex,aifs,jcsb,g-16px,padding(var(--x-dialog-padding,24px)),padding-bottom-0px]`
  },
  'x-dialog-title':{
    type:'statement',
    statement:`@components[m-0,fs-18px,fw-600,lh-28px]`
  },
  'x-dialog-body':{
    type:'statement',
    statement:`@components[padding(var(--x-dialog-padding,24px)),fs-14px,lh-22px,c--x-dialog-muted-color:slateTheme11]`
  },
  'x-dialog-footer':{
    type:'statement',
    statement:`
      @components[d-flex,aic,jc-flex-end,g-12px,padding(var(--x-dialog-padding,24px)),padding-top-0px]
      @components_form-display(contents)
    `
  },
  'x-dialog-sm':{ type:'statement', statement:`--x-dialog-width:360px` },
  'x-dialog-lg':{ type:'statement', statement:`--x-dialog-width:720px` },
  'x-dialog-sheet':{
    type:'statement',
    statement:`
      --x-dialog-width:420px
      --x-dialog-from:(translateX(100%))
      @components-[class][m-0px-0px-0px-auto,h-100dvh,xh-none,br-0px,border-width-0px,border-left-width-1px]
    `
  },

  // ================================================================
  // ACCORDION (native <details>/<summary>)
  // <div class="x-accordion-group">
  //   <details class="x-accordion" name="faq">          (same name = only one open at a time)
  //     <summary>Question</summary>
  //     <div class="x-accordion-content">Answer…</div>
  //   </details>
  // </div>
  // Vars: --x-accordion-border-color, --x-accordion-padding (as (16px_0)), --x-accordion-content-color
  // Smooth height animation needs the `interpolate-size` property entry and a browser
  // that supports ::details-content; elsewhere it simply opens without animation.
  // ================================================================
  'x-accordion-group':{
    type:'statement',
    statement:`@components[border-top-width-1px,border-top-style-solid,border-top-color--x-accordion-border-color:slateTheme6]`
  },
  'x-accordion':{
    type:'statement',
    statement:`
      @components[interpolate-size-allow-keywords,border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-accordion-border-color:slateTheme6]
      @components__summary[d-flex,aic,jcsb,g-12px,padding(var(--x-accordion-padding,16px_0)),fs-15px,fw-500,lh-22px,list-style-none,cursor-pointer,user-select-none]
      @components__summary--after[cont,flex-shrink-0,w-8px,h-8px,margin-right-4px,border-style-solid,border-color-currentColor,border-width-0px-2px-2px-0px,tf-rotate-45deg,transition-property-transform,transition-duration-0.2s]
      @components-[open]__summary--after-tf-rotate--135deg
      @components__summary--focus-visible[outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px]
      @components--details-content[h-0,overflow-clip,transition-property-height__content-visibility,transition-duration-0.25s,transition-behavior-allow-discrete]
      @components-[open]--details-content-h-auto
      @motion-reduce__summary--after-transition-duration-0s
      @motion-reduce--details-content-transition-duration-0s
    `
  },
  'x-accordion-content':{
    type:'statement',
    statement:`@components[padding-bottom-16px,fs-14px,lh-22px,c--x-accordion-content-color:slateTheme11]`
  },
};

export default components;