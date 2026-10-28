// ------------------------------------------------------------------
// AliasCSS theme helpers
//
// Every x- component uses theme-aware fallbacks (slateTheme*, accentRA*, redTheme* …)
// that compile to light-dark(). light-dark() only switches when the element has
// color-scheme set, so put x-theme on <html> once:
//
//   <html class="x-theme">                 follows the OS setting (light or dark)
//   <html class="x-theme x-theme-dark">    always dark
//   <section class="x-theme-light">        force one subtree light (or x-theme-dark)
//
// Rebrand every accent (buttons, focus rings, checked controls, tabs, links)
// with one variable:   :root { --accentColor: #0d74ce; }
// or as a class:       <html class="x-theme --accentColor:0d74ce">
//
// vars: --x-page-bg (slateTheme1), --x-page-color (slateTheme12)
// ------------------------------------------------------------------
const themeComponents = {
  'x-theme':{
    type:'statement',
    statement:`@base[color-scheme(light_dark),bgc--x-page-bg:slateTheme1,c--x-page-color:slateTheme12]`
  },
  'x-theme-light':{
    type:'statement',
    statement:`@theme-color-scheme(light)`
  },
  'x-theme-dark':{
    type:'statement',
    statement:`@theme-color-scheme(dark)`
  },
};

export default themeComponents;