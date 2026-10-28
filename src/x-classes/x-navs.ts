// AliasCSS navigation + content components
// tabs, breadcrumb, pagination, dropdown, prose, kbd, code
// ------------------------------------------------------------------
// Same conventions: @components layer, --x-* variables with token
// fallbacks, plain utilities override everything.
// ------------------------------------------------------------------

const focusRing =
  `outline-style-solid,outline-width-2px,outline-color--x-form-accent-color:accentRA1000,outline-offset-2px`;

const mono = `ff-ui-monospace__SFMono-Regular__Menlo__Consolas__monospace`;

const navContent = {

  // ================================================================
  // TABS  (styles for the ARIA tabs pattern; switching needs a few lines of JS)
  // <div role="tablist" class="x-tab-list" aria-label="Settings">
  //   <button role="tab" class="x-tab" aria-selected="true"  aria-controls="p1" id="t1">Profile</button>
  //   <button role="tab" class="x-tab" aria-selected="false" aria-controls="p2" id="t2" tabindex="-1">Billing</button>
  // </div>
  // <div role="tabpanel" class="x-tab-panel" id="p1" aria-labelledby="t1">…</div>
  // <div role="tabpanel" class="x-tab-panel" id="p2" aria-labelledby="t2" hidden>…</div>
  //
  // Variant: x-tab-list-pills (segmented control look)
  // vars: --x-tab-gap, --x-tab-height, --x-tab-padding, --x-tab-radius, --x-tab-color,
  //       --x-tab-hover-color, --x-tab-selected-color, --x-tab-selected-bg,
  //       --x-tab-indicator-color, --x-tab-border-color
  // ================================================================
  'x-tab-list':{
    type:'statement',
    statement:`--x-tab-line-color:--x-tab-border-color:slateTheme6 @components[d-flex,g--x-tab-gap:20px,overflow-x-auto,scrollbar-width(none),box-shadow(inset_0_-1px_0_var(--x-tab-line-color))]`
  },
  'x-tab':{
    type:'statement',
    statement:`
      @base-all-unset
      @components[position-relative,d-inline-flex,aic,jcc,g-6px,flex-shrink-0,h--x-tab-height:40px,padding-inline--x-tab-padding:4px,box-sizing-border-box,br--x-tab-radius:0px,fs-14px,fw-500,white-space-nowrap,cursor-pointer,c--x-tab-color:slateTheme11,bgc--x-tab-bg:transparent,transition-property-color__background-color__box-shadow,transition-duration-0.15s]
      @components--after[cont,position-absolute,l-0,r-0,btm-0,h-2px,br-2px,bgc-transparent,transition-property-background-color,transition-duration-0.15s]
      @components--hover-c--x-tab-hover-color:slateTheme12
      @components-[aria-selected=true][c--x-tab-selected-color:slateTheme12,bgc--x-tab-selected-bg:transparent,box-shadow(var(--x-tab-selected-shadow,none))]
      @components-[aria-selected=true]--after-bgc--x-tab-indicator-color:accentRA1000
      @components--focus-visible[${focusRing},outline-offset--2px]
      @components--disabled[o-0.5,cursor-not-allowed]
    `
  },
  'x-tab-panel':{
    type:'statement',
    statement:`
      @components[padding-block-16px]
      @components--focus-visible[${focusRing},br-6px]
    `
  },
  'x-tab-list-pills':{
    type:'statement',
    statement:`
      --x-tab-gap:4px
      --x-tab-height:32px
      --x-tab-padding:12px
      --x-tab-radius:8px
      --x-tab-selected-bg:slateTheme1
      --x-tab-indicator-color:transparent
      --x-tab-selected-shadow:(0_1px_3px_rgb(16_24_40_/_0.12))
      @components-[class][d-inline-flex,p-4px,br-10px,bgc--x-tab-list-bg:slateTheme3,box-shadow(none)]
    `
  },

  // ================================================================
  // BREADCRUMB
  // <nav aria-label="Breadcrumb">
  //   <ol class="x-breadcrumb">
  //     <li><a href="/">Home</a></li>
  //     <li><a href="/docs">Docs</a></li>
  //     <li><span aria-current="page">Tabs</span></li>
  //   </ol>
  // </nav>
  // vars: --x-breadcrumb-color, --x-breadcrumb-hover-color, --x-breadcrumb-current-color
  // ================================================================
  'x-breadcrumb':{
    type:'statement',
    statement:`
      @components[d-flex,flex-wrap-wrap,aic,g-8px,list-style-none,m-0,p-0,fs-14px,lh-20px,c--x-breadcrumb-color:slateTheme11]
      @components__li[d-inline-flex,aic,g-8px]
      @components__li--not(--first-child)--before[cont,w-6px,h-6px,box-sizing-border-box,border-style-solid,border-color-currentColor,border-width-1.5px-1.5px-0px-0px,tf-rotate-45deg,o-0.6]
      @components_a[c-inherit,td-none,br-4px]
      @components_a--hover[c--x-breadcrumb-hover-color:slateTheme12,td-underline]
      @components_a--focus-visible[${focusRing}]
      @components_all[aria-current=page][c--x-breadcrumb-current-color:slateTheme12,fw-500]
    `
  },

  // ================================================================
  // PAGINATION
  // <nav aria-label="Pagination">
  //   <ul class="x-pagination">
  //     <li><a href="?p=1" aria-label="Previous page">‹</a></li>
  //     <li><a href="?p=1">1</a></li>
  //     <li><a href="?p=2" aria-current="page">2</a></li>
  //     <li><span>…</span></li>
  //     <li><a href="?p=3" aria-label="Next page">›</a></li>
  //   </ul>
  // </nav>
  // Works with <a> or <button> inside each <li>. Disable with aria-disabled="true".
  // vars: --x-pagination-size (36px), --x-pagination-radius, --x-pagination-color,
  //       --x-pagination-hover-bg, --x-pagination-current-color, --x-form-accent-color
  // ================================================================
  'x-pagination':{
    type:'statement',
    statement:`
      @components[d-flex,flex-wrap-wrap,aic,g-4px,list-style-none,m-0,p-0]
      @base_button-all-unset
      @components_li__all[d-inline-flex,aic,jcc,mw--x-pagination-size:36px,h--x-pagination-size:36px,padding-inline-8px,box-sizing-border-box,br--x-pagination-radius:8px,fs-14px,fw-500,c--x-pagination-color:slateTheme11,td-none,transition-property-background-color__color,transition-duration-0.15s]
      @components_a--hover-bgc--x-pagination-hover-bg:slateTheme3
      @components_button--hover-bgc--x-pagination-hover-bg:slateTheme3
      @components_button-cursor-pointer
      @components_li__all--focus-visible[${focusRing}]
      @components_all[aria-current=page][bgc--x-form-accent-color:accentRA1000,c--x-pagination-current-color:white]
      @components_all[aria-disabled=true][o-0.4,pointer-events-none]
    `
  },

  // ================================================================
  // DROPDOWN (native popover)
  // <button class="x-button x-button-secondary" popovertarget="menu1">Options</button>
  // <div id="menu1" popover class="x-dropdown">
  //   <p class="x-dropdown-label">Project</p>
  //   <button class="x-dropdown-item">Rename</button>
  //   <a class="x-dropdown-item" href="#">Open in new tab</a>
  //   <hr class="x-dropdown-divider">
  //   <button class="x-dropdown-item x-dropdown-item-danger">Delete</button>
  // </div>
  // Opens/closes with no JS (click outside or Esc closes it). Positioned under the
  // button with anchor positioning (position-area + position-try-fallbacks) where
  // supported; elsewhere the browser shows it centered.
  // vars: --x-dropdown-min-width (180px), --x-dropdown-bg, --x-dropdown-color,
  //       --x-dropdown-border-color, --x-dropdown-radius, --x-dropdown-hover-bg
  // ================================================================
  'x-dropdown':{
    type:'statement',
    statement:`
      @components[m-0,inset-auto,margin-top-4px,position-area(bottom_span-right),position-try-fallbacks(flip-block),mw--x-dropdown-min-width:180px,p-4px,box-sizing-border-box,bgc--x-dropdown-bg:slateTheme1,c--x-dropdown-color:slateTheme12,border-width-1px,border-style-solid,border-color--x-dropdown-border-color:slateTheme6,br--x-dropdown-radius:10px,box-shadow(0_12px_24px_-6px_rgb(16_24_40_/_0.15))]
      @components[o-0,transform(translateY(-4px)),transition-property-opacity__transform__display__overlay,transition-duration-0.15s,transition-timing-function-ease-out,transition-behavior-allow-discrete]
      @components--popover-open[o-1,tf-none]
      @[components,starting-style]--popover-open[o-0,transform(translateY(-4px))]
      @motion-reduce-transition-duration-0s
    `
  },
  'x-dropdown-item':{
    type:'statement',
    statement:`
      @base-all-unset
      @components[d-flex,aic,g-8px,w-100%,box-sizing-border-box,padding(8px_10px),br-6px,fs-14px,lh-20px,c-inherit,text-align-left,cursor-pointer]
      @components--hover-bgc--x-dropdown-hover-bg:slateTheme3
      @components--focus-visible[bgc--x-dropdown-hover-bg:slateTheme3,outline-none]
      @components--disabled[o-0.5,cursor-not-allowed]
      @components-[aria-disabled=true][o-0.5,pointer-events-none]
    `
  },
  'x-dropdown-item-danger':{
    type:'statement',
    statement:`
      --x-dropdown-hover-bg:redTheme3
      @components-[class]-c-redTheme11
    `
  },
  'x-dropdown-divider':{
    type:'statement',
    statement:`
      @base-all-unset
      @components[d-block,h-1px,margin-block-4px,bgc--x-dropdown-border-color:slateTheme6]
    `
  },
  'x-dropdown-label':{
    type:'statement',
    statement:`@components[m-0,padding(6px_10px_4px),fs-12px,fw-600,lh-16px,c--x-dropdown-label-color:slateTheme11]`
  },

  // ================================================================
  // PROSE (long-form content: blog posts, docs, CMS HTML)
  // <article class="x-prose"> …plain HTML… </article>
  // Sizes: x-prose-sm, x-prose-lg (everything scales in em)
  // vars: --x-prose-font-size (16px), --x-prose-max (68ch), --x-prose-color,
  //       --x-prose-heading-color, --x-prose-link-color, --x-prose-muted-color,
  //       --x-prose-border-color, --x-prose-code-bg, --x-prose-pre-bg, --x-prose-pre-color
  // ================================================================
  'x-prose':{
    type:'statement',
    statement:`
      @components[xw--x-prose-max:68ch,fs--x-prose-font-size:16px,lh-1.75,c--x-prose-color:slateTheme11]

      @components_h1[margin(0_0_0.9em),fs-2.25em,fw-800,lh-1.15,les--0.02em,c--x-prose-heading-color:slateTheme12]
      @components_h2[margin(2em_0_0.8em),fs-1.5em,fw-700,lh-1.35,les--0.01em,c--x-prose-heading-color:slateTheme12]
      @components_h3[margin(1.6em_0_0.6em),fs-1.25em,fw-600,lh-1.5,c--x-prose-heading-color:slateTheme12]
      @components_h4[margin(1.5em_0_0.5em),fs-1em,fw-600,lh-1.5,c--x-prose-heading-color:slateTheme12]

      @components_p[margin-block-1.25em]
      @components_a[c--x-prose-link-color:accentRATheme1200,fw-500,td-underline,text-underline-offset-2px]
      @components_a--hover-text-decoration-thickness-2px
      @components_strong[fw-600,c--x-prose-heading-color:slateTheme12]

      @components_ul[margin-block-1.25em,padding-left-1.5em,list-style-type-disc]
      @components_ol[margin-block-1.25em,padding-left-1.5em,list-style-type-decimal]
      @components_li[margin-block-0.4em]
      @components_li--marker-c--x-prose-muted-color:slateTheme9
      @components_li_ul[margin-block-0.4em]
      @components_li_ol[margin-block-0.4em]

      @components_blockquote[margin(1.6em_0),padding-left-1em,border-left-width-3px,border-left-style-solid,border-left-color--x-prose-border-color:slateTheme6,font-style-italic,c--x-prose-muted-color:slateTheme11]

      @components_code[padding(0.15em_0.35em),br-4px,fs-0.875em,fw-600,c--x-prose-heading-color:slateTheme12,bgc--x-prose-code-bg:slateTheme3,${mono}]
      @components_pre[margin(1.6em_0),padding(1em_1.25em),br-8px,overflow-x-auto,fs-0.875em,lh-1.7,bgc--x-prose-pre-bg:slateDark3,c--x-prose-pre-color:slateDark12,${mono}]
      @components_pre_code[p-0,fs-inherit,fw-400,c-inherit,bgc-transparent]

      @components_hr[margin(3em_0),border-width-0px,border-top-width-1px,border-top-style-solid,border-top-color--x-prose-border-color:slateTheme6]
      @components_img[d-block,xw-100%,h-auto,br-8px,margin(2em_0)]
      @components_video[d-block,xw-100%,h-auto,br-8px,margin(2em_0)]
      @components_figure[margin(2em_0)]
      @components_figure_img[margin-block-0px]
      @components_figcaption[margin-top-0.75em,fs-0.875em,c--x-prose-muted-color:slateTheme11]

      @components_table[w-100%,margin(2em_0),border-collapse-collapse,fs-0.875em]
      @components_th[padding(0.6em_0.75em),text-align-left,fw-600,c--x-prose-heading-color:slateTheme12,border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-prose-border-color:slateTheme7]
      @components_td[padding(0.6em_0.75em),border-bottom-width-1px,border-bottom-style-solid,border-bottom-color--x-prose-border-color:slateTheme6]

      @components__all--first-child-margin-top-0px
      @components__all--last-child-margin-bottom-0px
    `
  },
  'x-prose-sm':{ type:'statement', statement:`--x-prose-font-size:14px` },
  'x-prose-lg':{ type:'statement', statement:`--x-prose-font-size:18px` },

  // ================================================================
  // KBD + CODE
  // Press <kbd class="x-kbd">Ctrl</kbd> + <kbd class="x-kbd">K</kbd>
  // Use <code class="x-code">npm i aliascss</code> inline
  // <pre class="x-code-block"><code>…</code></pre>
  // ================================================================
  'x-kbd':{
    type:'statement',
    statement:`@components[d-inline-flex,aic,jcc,mw-1.75em,padding(0.1em_0.45em),box-sizing-border-box,br-6px,fs-0.8em,fw-500,lh-1.4,white-space-nowrap,vertical-align-baseline,${mono},c--x-kbd-color:slateTheme12,bgc--x-kbd-bg:slateTheme2,border-width-1px,border-style-solid,border-color--x-kbd-border-color:slateTheme7,border-bottom-width-2px]`
  },
  'x-code':{
    type:'statement',
    statement:`@components[padding(0.15em_0.35em),br-4px,fs-0.875em,${mono},c--x-code-color:slateTheme12,bgc--x-code-bg:slateTheme3,overflow-wrap-break-word]`
  },
  'x-code-block':{
    type:'statement',
    statement:`
      @components[d-block,m-0,padding(16px_20px),br--x-code-radius:10px,overflow-x-auto,white-space-pre,tab-size-2,fs-13px,lh-1.7,${mono},c--x-code-block-color:slateDark12,bgc--x-code-block-bg:slateDark3]
      @components_code[p-0,fs-inherit,c-inherit,bgc-transparent]
    `
  },
};

export default navContent;