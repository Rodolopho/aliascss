import prebuild from "./prebuild.js";
import { cssVarWithDefault,splitByCommaOutsideParens } from "./utils/helper.js";
import color from './compilers/color.js';
import length from './compilers/length.js';
// import {compiler} from './returnStatement.js';
type Property = {
    alias?:string,
    property?: string,
    test?:RegExp,
    type?:string,
    values?:string[],
    groups?:{[key:string]:string},
    statement?:string,
    compiler?:(a:string, b:{ [key: string]: { [key: string]: string}})=>any,

}



const cssCustomCompilers:{
    [key:string]:Property
}={
    ...prebuild,

// 'Button':{
//     type:'group',
//     compiler:(value,custom)=>{
//         let stm='';
//         const order=['color','background-color','border-color'];
//         const values=value.replace(/^\(|\)$/g,'').split(',');
//         values.forEach((e,i)=>{
//             if(i<order.length){
//                 stm+=`${order[i]}:${color(e,custom)};`
//             }
//         });
//         return stm; 
//     }
  
//     options:{
//         'solid':'background-color:var(--main-color),color:var(--main-text-color,#fff)',
//         'outline':'--background-color:var(--outline-bg-color,transparent),--button-color:var(--main-color)',
//         'link':'background-color:var(--outline-bg-color,transparent),color:var(--main-color),border:none',
//         'ghost':'background:transparent',
//         'primary':'--button-main-color:var(--primary-color,),',
//         'success':'',
//         'error':'',
//         'warning':'',
//         'info':'',
//         'xs':'border-radius: 4px;padding: 0px 8px;font-size: 12px;height: 24px;line-height: 16px;gap: 4px;',
//         'sm':'border-radius: 4px;padding: 0px 12px;font-size: 14px;height: 32px;line-height: 20px;gap: 8px;',
//         'md':'border-radius: 4px;padding: 0px 15px;font-size: 15px;font-weight: 500;height: 35px;line-height: 1;',
//         'lg':'border-radius: 6px;padding: 0px 16px;font-size: 16px;height: 40px;line-height: 24px;gap: 12px;',
//         'lg':'border-radius: 6px; padding: 0px 24px;font-size: 18px;height: 48px;line-height: 26px;gap: 14px;',
//     },


// },
'InsetRA':{
    type:'group',
    compiler:(value,custom)=>{
        // const val=value.replace(/^\(/,'').replace(/\)$/,'').trim();
        const stm=`
    --lightness-1000: 67.0121%;
    --border-color: var(--gray-400,${color('grayRATheme400',custom)});
    --border-color-disabled: var(--gray-300,${color('grayRATheme300',custom)});
    --border-color-hover: var(--gray-500,${color('grayRATheme500',custom)});
    --invalid-color: oklch(from ${color('redRA',custom)} var(--lightness-1000) c h);
    --gray-50: #ffffff;
    --field-background: var(--gray-50);
    --inset-background: var(--field-background);
    --inset-border: var(--border-color);
    --inset-border-size: 1px;
    --inset-shadow-offset: 2px;
    --inset-shadow-size: 4px;


    background: var(--inset-background);
    box-shadow:
      inset 0 0 0 var(--inset-border-size) var(--inset-border),
      /* border */ inset 0 var(--inset-shadow-offset) var(--inset-shadow-size) rgb(0 0 0 / 0.15),
      /* inner shadow */ 0 1px 0 var(--gray-50); /* bottom specular highlight */
    transition: box-shadow 200ms;
    forced-color-adjust: none;

    @media (prefers-color-scheme: dark) {
      --inset-border: var(--gray-200,${color('grayRATheme200',custom)});
      --border-color-hover: var(--gray-300,${color('grayRATheme300',custom)});
      --inset-highlight: var(--gray-400,${color('grayRATheme400',custom)});
      --inset-shadow-size: 6px;
     --gray-50: oklch(22% 0 0);

      box-shadow:
        inset 0 calc(-1 * var(--inset-border-size)) 0 var(--inset-highlight),
        /* bottom specular highlight */ inset 0 0 0 var(--inset-border-size) var(--inset-border),
        /* border */ inset 0 1px var(--inset-shadow-size) rgb(0 0 0); /* inner shadow */
    }

    &:where([data-hovered], [data-pressed]) {
      --inset-border: var(--border-color-hover);
    }

    @media (forced-colors: active) {
      --inset-border: ButtonBorder;
      box-shadow: inset 0 0 0 var(--inset-border-size) var(--inset-border);
    }

    &:where([data-invalid]) {
      --inset-border: var(--invalid-color);
      --inset-highlight: var(--inset-border);
    }

    &:where([data-disabled]) {
      box-shadow: inset 0 0 0 1px var(--border-color-disabled);
    }

    &.track {
      --inset-shadow-offset: 1px;
      --inset-shadow-size: 3px;

      @media (prefers-color-scheme: light) {
        --inset-background: var(--gray-300,${color('grayRATheme300',custom)});
        --inset-border: var(--gray-500,${color('grayRATheme500',custom)});
        --inset-border-size: 0.5px;
        
      }

      @media (forced-colors: active) {
        --field-background: Field;
        --border-color-disabled: GrayText;
        --border-color-hover: ButtonBorder; 
        --inset-background: Field;
        --inset-border: ButtonBorder;
        --inset-border-size: 1px;
        --invalid-color: LinkText;
      }
    }
  `;
        return stm;

    }

},
'ButtonRA':{
    type:'group',
    compiler:(value,custom)=>{
        const val=value.replace(/^\(/,'').replace(/\)$/,'').trim();
        const stm=`
            ${val?('--accentColor:'+color(val,custom)+";"):''}
            --button-color: ${color('accentRA',custom)};
            --button-background: ${color('accentRATheme100',custom)};
            --button-gradient:${color('accentRATheme200',custom)};
            --button-border: ${color('accentRATheme300',custom)};
            --button-highlight: rgb(255 255 255 / 0.8);
            --button-shadow: ${color('accentRATheme400',custom)};
            --button-border-size: 1px;
            --button-text: ${color('accentRATheme1400',custom)};
            --button-gradient-size: 8px;
            --text-color: var(--gray-1200,${color('grayRATheme1200',custom)});
            --text-color-hover: var(--gray-1300,${color('grayRATheme1300',custom)});
            --text-color-disabled: var(--gray-600,${color('grayRATheme600',custom)});
    
    background:var(--button-background);
    display:inline-flex;align-items:center;justify-content:center;
    color: var(--button-text);
    box-shadow: 
      inset 0 -1px 0 var(--button-shadow), /* bottom shadow */
      inset 0 0 0 var(--button-border-size) var(--button-border), /* border */
      inset 0px calc(var(--button-border-size) + 1px) 0px var(--button-highlight), /* top specular highlight */
      inset 0px calc(-1 * var(--button-gradient-size)) var(--button-gradient-size) -2px var(--button-gradient); /* inner gradient */
    outline: none;
    transition-property: background, color, scale, box-shadow;
    transition-duration: 200ms;
    will-change: scale;
    forced-color-adjust: none;
    -webkit-tap-highlight-color: transparent;

    @media (prefers-color-scheme: dark) {
      --button-shadow: ${color('accentRATheme200',custom)};
      --button-highlight: rgb(255 255 255 / 0.15);
      box-shadow:
        inset 0 var(--button-border-size) 0 var(--button-highlight), /* top specular highlight */
        inset 0 calc(-1 * var(--button-border-size)) 0 var(--button-shadow), /* bottom shadow */
        inset 0 0 0 var(--button-border-size) var(--button-border), /* border */
        inset 0 var(--button-gradient-size) var(--button-gradient-size) -2px var(--button-gradient); /* inner gradient */
    }

    &:where([data-pressed]) {
      --button-background: ${color('accentRATheme200',custom)};
    }

    &:where([data-focus-visible]) {
      outline: 2px solid var(--focus-ring-color,${color('accentRATheme1000',custom)});
      outline-offset: 2px;
    }

    &:where([data-variant=secondary]) {
      --button-color: ${color('grayRA',custom)};
    }

    &:where([data-variant=quiet]) {
      --button-background: none;
      --button-text: var(--text-color);
      box-shadow: 0 0 0 1px transparent;

      &:where([data-hovered], [data-pressed]) {
        --button-background: ${color('accentRATheme200',custom)};
        --button-text: ${color('accentRATheme1400',custom)};
        box-shadow: 0 0 0 1px ${color('accentRATheme200',custom)};
      }
    }

    &:where([data-selected]) {
      --button-background: oklch(from var(--button-color) 55% c h);
      --button-border: oklch(from var(--button-color) 50% c h);
      --button-gradient: var(--button-border);
      --button-highlight: rgb(255 255 255 / 0.2);
      --button-shadow: oklch(from var(--button-color) 30% c h);
      --button-text: var(--highlight-foreground);

      box-shadow:
        inset 0 -1px 0 var(--button-shadow), /* bottom shadow */
        inset 0 0 0 1px var(--button-border), /* border */
        inset 0 2px 0 var(--button-highlight), /* top specular highlight */
        inset 0 calc(-1 * var(--button-gradient-size)) var(--button-gradient-size) var(--button-gradient); /* inner gradient */

      @media (prefers-color-scheme: dark) {
        --button-highlight: rgb(255 255 255 / 0.4);
        --button-gradient: rgb(255 255 255 / 0.2);
        --button-shadow: var(--button-border);
        box-shadow:
          inset 0 1px 0 var(--button-highlight), /* top specular highlight */
          inset 0 var(--button-gradient-size) var(--button-gradient-size) var(--button-gradient), /* inner gradient */
          inset 0 0 0 1px var(--button-border); /* border */
      }

      &:where([data-pressed]) {
        --button-background: oklch(from var(--button-color) 50% c h);
      }
    }

    &:where([data-disabled]) {
      box-shadow: none;
      --button-background: var(--border-color-disabled);
      --button-text: var(--text-color-disabled);

      &:where([data-variant=quiet]) {
        --button-background: none;
      }
    }

    @media (forced-colors: active) {
      --button-background: ButtonFace;
      --button-text: ButtonText;
      --button-border: ButtonBorder;
      box-shadow: inset 0 0 0 var(--button-border-size) var(--button-border);

      &:where([data-variant=quiet]) {
        --button-border: transparent;
        &:where([data-hovered], [data-pressed]) {
          --button-border: ButtonBorder;
        }
      }

      &:where([data-selected]) {
        --button-background: Highlight;
        --button-text: HighlightText;
        --button-border: Highlight;
      }

      &:where([data-disabled]) {
        --button-background: ButtonFace;
        --button-text: GrayText;
        --button-border: GrayText;

        &:where([data-variant=quiet]) {
          --button-border: transparent;
        }
      }
  }`
        // const order=['padding','margin','gap'];
        // const values=value.replace(/^\(|\)$/g,'').split(',');
        // values.forEach((e,i)=>{
        //     if(i<order.length && e){
        //         if(/--[a-zA-Z]/.test(e)){
        //             stm+=`${order[i]}:var(${e});`
        //         }else{
        //             stm+=`${order[i]}:${length(e)};`
        //         }
                
        //     }
        // });
        return stm; 
    }
},
'UseColorScale':{
    type:'group',
    compiler:(value,custom,)=>{
        let name='tint';
        const values=value.replace(/^\(|\)$/g,'').split(',');
        if(values.length===2 && values[1]) name=values[1]; 
        if(!values[0]) return
        return `

    --${name}:${color(values[0],custom)};
    --lightness-100: 98.1187%;
    --lightness-200: 95.2045%;
    --lightness-300: 91.1434%;
    --lightness-400: 85.1751%;
    --lightness-500: 79.1773%;
    --lightness-600: 72.3297%;
    --lightness-700: 67.0121%;
    --lightness-800: 62.3039%;
    --lightness-900: 57.9699%;
    --lightness-1000: 51.9076%;
    --lightness-1100: 46.9058%;
    --lightness-1200: 41.0821%;
    --lightness-1300: 35.3616%;
    --lightness-1400: 29.6725%;
    --lightness-1500: 24.5366%;
    --lightness-1600: 16.6959%;
    --chroma-100: calc(l * c * 0.5);
    --chroma-200: calc(l * c * 0.6);
    --chroma-300: calc(l * c * 0.7);
    --chroma-400: calc(l * c * 0.8);
    --chroma-500: calc(l * c * 0.9);
    --chroma-600: c;
    --chroma-700: c;
    --chroma-800: c;
    --chroma-900: c;
    --chroma-1000: c;
    --chroma-1100: c;
    --chroma-1200: c;
    --chroma-1300: c;
    --chroma-1400: c;
    --chroma-1500: c;
    --chroma-1600: c;
    @media (prefers-color-scheme: dark) {
    --lightness-100: 29.6725%;
    --lightness-200: 35.3616%;
    --lightness-300: 41.0821%;
    --lightness-400: 46.9058%;
    --lightness-500: 51.9076%;
    --lightness-600: 57.9699%;
    --lightness-700: 56.1347%;
    --lightness-800: 59.2866%;
    --lightness-900: 62.3039%;
    --lightness-1000: 67.0121%;
    --lightness-1100: 72.3297%;
    --lightness-1200: 79.1773%;
    --lightness-1300: 85.1751%;
    --lightness-1400: 91.1434%;
    --lightness-1500: 95.2045%;
    --lightness-1600: 100%;
  }

  --${name}-100: oklch(from var(--${name}) var(--lightness-100) var(--chroma-100) h);
  --${name}-200: oklch(from var(--${name}) var(--lightness-200) var(--chroma-200) h);
  --${name}-300: oklch(from var(--${name}) var(--lightness-300) var(--chroma-300) h);
  --${name}-400: oklch(from var(--${name}) var(--lightness-400) var(--chroma-400) h);
  --${name}-500: oklch(from var(--${name}) var(--lightness-500) var(--chroma-500) h);
  --${name}-600: oklch(from var(--${name}) var(--lightness-600) var(--chroma-600) h);
  --${name}-700: oklch(from var(--${name}) var(--lightness-700) var(--chroma-700) h);
  --${name}-800: oklch(from var(--${name}) var(--lightness-800) var(--chroma-800) h);
  --${name}-900: oklch(from var(--${name}) var(--lightness-900) var(--chroma-900) h);
  --${name}-1000: oklch(from var(--${name}) var(--lightness-1000) var(--chroma-1000) h);
  --${name}-1100: oklch(from var(--${name}) var(--lightness-1100) var(--chroma-1100) h);
  --${name}-1200: oklch(from var(--${name}) var(--lightness-1200) var(--chroma-1200) h);
  --${name}-1300: oklch(from var(--${name}) var(--lightness-1300) var(--chroma-1300) h);
  --${name}-1400: oklch(from var(--${name}) var(--lightness-1400) var(--chroma-1400) h);
  --${name}-1500: oklch(from var(--${name}) var(--lightness-1500) var(--chroma-1500) h);
  --${name}-1600: oklch(from var(--${name}) var(--lightness-1600) var(--chroma-1600) h);

        `

    }
},
// Button:{
//     type:'group',
//     compiler:(value,custom)=>{
//         let stm=`
//         `
//     }
// },
'Space':{
    type:'group',
    compiler:(value,custom)=>{
        let stm='';
        const order=['padding','margin','gap'];
        const values=value.replace(/^\(|\)$/g,'').split(',');
        values.forEach((e,i)=>{
            if(i<order.length && e){
                if(/--[a-zA-Z]/.test(e)){
                    stm+=`${order[i]}:var(${e});`
                }else{
                    stm+=`${order[i]}:${length(e)};`
                }
                
            }
        });
        return stm; 
    }
},
// 'Grid':{
//     type:'group',
//     compiler:(value,custom)=>{
//         let stm=`display:grid;grid-template-columns:repeat(var(--columns),1fr);--columns:12;`;
//         const order=['xs','md','gap'];
//         const values=value.replace(/^\(|\)$/g,'').split(',');
//         values.forEach((e,i)=>{
//             if(i<order.length && e){
//                 if(/--[a-zA-Z]/.test(e)){
//                     stm+=`${order[i]}:var(${e});`
//                 }else{
//                     stm+=`${order[i]}:${length(e)};`
//                 }
                
//             }
//         });
//         return stm; 
//     }
// },
'Size':{
    type:'group',
    compiler:(value,custom)=>{
        if(!value.replace(/^\(|\)$/g,'').trim()) return;
        let stm='';
        const order=['width','height','border-radius'];
        const values=value.replace(/^\(|\)$/g,'').split(',');
        if(values.length===1){
            const val=/--[a-zA-Z]/.test(values[0])?`var(${values[0]})`:length(values[0])
            return `width:${val};height:${val}`
        }
        values.forEach((e,i)=>{
            if(i<order.length && e){
                if(/--[a-zA-Z]/.test(e)){
                    stm+=`${order[i]}:var(${e});`
                }else{
                    stm+=`${order[i]}:${length(e)};`
                }
                
            }
        });
        return stm; 
    }
},
'Font':{
    type:'group',
    compiler:(value,custom)=>{
        let stm='';
        const order=['font-size','font-weight','line-height','letter-spacing'];
        const values=value.replace(/^\(|\)$/g,'').split(',');
        values.forEach((e,i)=>{
            if(i<order.length && e){
                if(/--[a-zA-Z]/.test(e)){
                    stm+=`${order[i]}:var(${e});`
                }else{
                    stm+=`${order[i]}:${length(e)};`
                }
                
            }
        });
        return stm; 
    }
},

'Color':{
    type:'group',
    compiler:(value,custom)=>{
        let stm='';
        const order=['color','background-color','border-color'];
        const values=value.replace(/^\(|\)$/g,'').split(',');
        values.forEach((e,i)=>{
            if(i<order.length && e){
                stm+=`${order[i]}:${color(e,custom)};`
            }
        });
        return stm; 
    }
},
'Theme':{
    type:'group',
    compiler:(value,custom)=>{
        const values=value.replace(/^\(|\)$/g,'').split(',');
        if(values.length===3){
            return `${values[0]}:light-dark(${color(values[1],custom)||values[1]},${color(values[2],custom)||values[2]})`
        }else{
            return '';
        }
        
    }},    


'ring':{
    type:'group',
    compiler:(value,custom)=>{
        if(/^--[a-zA-Z]/.test(value)){

          return `box-shadow:0 0 0 var(--ring-width,2px) ${cssVarWithDefault(value,color,custom)}`;  
        }
        return `box-shadow:0 0 0 var(--ring-width,2px) ${color(value,custom)}`;
        
    }
},

// padding, margin
'padding-x':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `padding-left:${cssVarWithDefault(y,length)};padding-right:${cssVarWithDefault(y,length)}`;
        }
        const value=y.split('-');
        if(value.length===3){
            return `padding-left:${value[1]};padding-right:${value[2]}`;
        }else if(value.length===2){
            return `padding-left:${value[1]};padding-right:${value[1]}`;
        }
        // else{
        //     return `padding-left:${y};padding-right:${y}`;
        // }
        },
    groups:{
        0:"padding-left:0;padding-right:0",
    1:`padding-left:var(--space-1,${1/4}rem);padding-right:var(--space-1,${1/4}rem)`,
    2:`padding-left:var(--space-2,${2/4}rem);padding-right:var(--space-2,${2/4}rem)`,
    3:`padding-left:var(--space-3,${3/4}rem);padding-right:var(--space-3,${3/4}rem)`,
    4:`padding-left:var(--space-4,${4/4}rem);padding-right:var(--space-4,${4/4}rem)`,
    5:`padding-left:var(--space-5,${5/4}rem);padding-right:var(--space-5,${5/4}rem)`,
    6:`padding-left:var(--space-6,${6/4}rem);padding-right:var(--space-6,${6/4}rem)`,
    7:`padding-left:var(--space-7,${7/4}rem);padding-right:var(--space-7,${7/4}rem)`,
    8:`padding-left:var(--space-8,${8/4}rem);padding-right:var(--space-8,${8/4}rem)`,
    9:`padding-left:var(--space-9,${9/4}rem);padding-right:var(--space-9,${9/4}rem)`,
    10:`padding-left:var(--space-10,${10/4}rem);padding-right:var(--space-10,${10/4}rem)`,
   
    },
},

'px':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `padding-left:var(${y});padding-right:var(${y})`;
        }
        const value=y.split('-');
        if(value.length===3){
            return `padding-left:${value[1]};padding-right:${value[2]}`;
        }else if(value.length===2){
            return `padding-left:${value[1]};padding-right:${value[1]}`;
        }
        // else{
        //     return `padding-left:${y};padding-right:${y}`;
        // }
        },
    groups:{
        0:"padding-left:0;padding-right:0",
    1:`padding-left:var(--space-1,${1/4}rem);padding-right:var(--space-1,${1/4}rem)`,
    2:`padding-left:var(--space-2,${2/4}rem);padding-right:var(--space-2,${2/4}rem)`,
    3:`padding-left:var(--space-3,${3/4}rem);padding-right:var(--space-3,${3/4}rem)`,
    4:`padding-left:var(--space-4,${4/4}rem);padding-right:var(--space-4,${4/4}rem)`,
    5:`padding-left:var(--space-5,${5/4}rem);padding-right:var(--space-5,${5/4}rem)`,
    6:`padding-left:var(--space-6,${6/4}rem);padding-right:var(--space-6,${6/4}rem)`,
    7:`padding-left:var(--space-7,${7/4}rem);padding-right:var(--space-7,${7/4}rem)`,
    8:`padding-left:var(--space-8,${8/4}rem);padding-right:var(--space-8,${8/4}rem)`,
    9:`padding-left:var(--space-9,${9/4}rem);padding-right:var(--space-9,${9/4}rem)`,
    10:`padding-left:var(--space-10,${10/4}rem);padding-right:var(--space-10,${10/4}rem)`,
  
    },
},

'padding-y':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `padding-top:var(${y});padding-bottom:var(${y})`;
        }
        const value=y.split('-');
        if(value.length===3){
            return `padding-top:${value[1]};padding-bottom:${value[2]}`;
        }else if(value.length===2){
            return `padding-top:${value[1]};padding-bottom:${value[1]}`;
        }
        // else{
        //     return `padding-top:${y};padding-bottom:${y}`;
        // }
        },
    groups:{
        0:"padding-top:0;padding-bottom:0",
        1:`padding-top:var(--space-1,${1/4}rem);padding-bottom:var(--space-1,${1/4}rem)`,
        2:`padding-top:var(--space-2,${2/4}rem);padding-bottom:var(--space-2,${2/4}rem)`,
        3:`padding-top:var(--space-3,${3/4}rem);padding-bottom:var(--space-3,${3/4}rem)`,
        4:`padding-top:var(--space-4,${4/4}rem);padding-bottom:var(--space-4,${4/4}rem)`,
        5:`padding-top:var(--space-5,${5/4}rem);padding-bottom:var(--space-5,${5/4}rem)`,
        6:`padding-top:var(--space-6,${6/4}rem);padding-bottom:var(--space-6,${6/4}rem)`,
        7:`padding-top:var(--space-7,${7/4}rem);padding-bottom:var(--space-7,${7/4}rem)`,
        8:`padding-top:var(--space-8,${8/4}rem);padding-bottom:var(--space-8,${8/4}rem)`,
        9:`padding-top:var(--space-9,${9/4}rem);padding-bottom:var(--space-9,${9/4}rem)`,
        10:`padding-top:var(--space-10,${10/4}rem);padding-bottom:var(--space-10,${10/4}rem)`,
     
    },
},
'py':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `padding-top:var(${y});padding-bottom:var(${y})`;
        }
        const value=y.split('-');
        if(value.length===3){
            return `padding-top:${value[1]};padding-bottom:${value[2]}`;
        }else if(value.length===2){
            return `padding-top:${value[1]};padding-bottom:${value[1]}`;
        }
        // else{
        //     return `padding-top:${y};padding-bottom:${y}`;
        // }
        },
    groups:{
        0:"padding-top:0;padding-bottom:0",
        1:`padding-top:var(--space-1,${1/4}rem);padding-bottom:var(--space-1,${1/4}rem)`,
        2:`padding-top:var(--space-2,${2/4}rem);padding-bottom:var(--space-2,${2/4}rem)`,
        3:`padding-top:var(--space-3,${3/4}rem);padding-bottom:var(--space-3,${3/4}rem)`,
        4:`padding-top:var(--space-4,${4/4}rem);padding-bottom:var(--space-4,${4/4}rem)`,
        5:`padding-top:var(--space-5,${5/4}rem);padding-bottom:var(--space-5,${5/4}rem)`,
        6:`padding-top:var(--space-6,${6/4}rem);padding-bottom:var(--space-6,${6/4}rem)`,
        7:`padding-top:var(--space-7,${7/4}rem);padding-bottom:var(--space-7,${7/4}rem)`,
        8:`padding-top:var(--space-8,${8/4}rem);padding-bottom:var(--space-8,${8/4}rem)`,
        9:`padding-top:var(--space-9,${9/4}rem);padding-bottom:var(--space-9,${9/4}rem)`,
        10:`padding-top:var(--space-10,${10/4}rem);padding-bottom:var(--space-10,${10/4}rem)`,

    },
},
// Margin
'margin-x':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `margin-left:var(${y});margin-right:var(${y})`;
        }
        const value=y.replace(/--/g,'-M').split('-');
        if(value.length===3){
            return `margin-left:${value[1].replace("M",'-')};margin-right:${value[2].replace("M",'-')}`;
        }else if(value.length===2){
            return `margin-left:${value[1].replace("M",'-')};margin-right:${value[1].replace("M",'-')}`;
        }
        // else{
        //     return `margin-left:${y};margin-right:${y}`;
        // }
        },
    groups:{
        0:"margin-right:0;margin-left:0",
        1:`margin-right:var(--space-1,${1/4}rem);margin-left:var(--space-1,${1/4}rem)`,
        '-1':`margin-right:calc( -1 * var(--space-1,${1/4}rem));margin-left:calc( -1 * var(--space-1,${1/4}rem))`,
        2:`margin-right:var(--space-2,${2/4}rem);margin-left:var(--space-2,${2/4}rem)`,
        '-2':`margin-right:calc( -1 * var(--space-2,${2/4}rem));margin-left:calc( -1 * var(--space-2,${2/4}rem))`,
        3:`margin-right:var(--space-3,${3/4}rem);margin-left:var(--space-3,${3/4}rem)`,
        '-3':`margin-right:calc( -1 * var(--space-3,${3/4}rem));margin-left:calc( -1 * var(--space-3,${3/4}rem))`,
        4:`margin-right:var(--space-4,${4/4}rem);margin-left:var(--space-4,${4/4}rem)`,
        '-4':`margin-right:calc( -1 * var(--space-4,${4/4}rem));margin-left:calc( -1 * var(--space-4,${4/4}rem))`,
        5:`margin-right:var(--space-5,${5/4}rem);margin-left:var(--space-5,${5/4}rem)`,
        '-5':`margin-right:calc( -1 * var(--space-5,${5/4}rem));margin-left:calc( -1 * var(--space-5,${5/4}rem))`,
        6:`margin-right:var(--space-6,${6/4}rem);margin-left:var(--space-6,${6/4}rem)`,
        '-6':`margin-right:calc( -1 * var(--space-6,${6/4}rem));margin-left:calc( -1 * var(--space-6,${6/4}rem))`,
        7:`margin-right:var(--space-7,${7/4}rem);margin-left:var(--space-7,${7/4}rem)`,
        '-7':`margin-right:calc( -1 * var(--space-7,${7/4}rem));margin-left:calc( -1 * var(--space-7,${7/4}rem))`,
        8:`margin-right:var(--space-8,${8/4}rem);margin-left:var(--space-8,${8/4}rem)`,
        '-8':`margin-right:calc( -1 * var(--space-8,${8/4}rem));margin-left:calc( -1 * var(--space-8,${8/4}rem))`,
        9:`margin-right:var(--space-9,${9/4}rem);margin-left:var(--space-9,${9/4}rem)`,
        '-9':`margin-right:calc( -1 * var(--space-9,${9/4}rem));margin-left:calc( -1 * var(--space-9,${9/4}rem))`,
        10:`margin-right:var(--space-10,${10/4}rem);margin-left:var(--space-10,${10/4}rem)`,
        '-10':`margin-right:calc( -1 * var(--space-10,${10/4}rem));margin-left:calc( -1 * var(--space-10,${10/4}rem))`,
     
    },
},
'mx':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `margin-left:var(${y});margin-right:var(${y})`;
        }
        const value=y.replace(/--/g,'-M').split('-');
        if(value.length===3){
            return `margin-left:${value[1].replace("M",'-')};margin-right:${value[2].replace("M",'-')}`;
        }else if(value.length===2){
            return `margin-left:${value[1].replace("M",'-')};margin-right:${value[1].replace("M",'-')}`;
        }
        // else{
        //     return `margin-left:${y};margin-right:${y}`;
        // }
        },
    groups:{
        0:"margin-left:0;margin-right:0",
        1:`margin-right:var(--space-1,${1/4}rem);margin-left:var(--space-1,${1/4}rem)`,
        '-1':`margin-right:calc( -1 * var(--space-1,${1/4}rem));margin-left:calc( -1 * var(--space-1,${1/4}rem))`,
        2:`margin-right:var(--space-2,${2/4}rem);margin-left:var(--space-2,${2/4}rem)`,
        '-2':`margin-right:calc( -1 * var(--space-2,${2/4}rem));margin-left:calc( -1 * var(--space-2,${2/4}rem))`,
        3:`margin-right:var(--space-3,${3/4}rem);margin-left:var(--space-3,${3/4}rem)`,
        '-3':`margin-right:calc( -1 * var(--space-3,${3/4}rem));margin-left:calc( -1 * var(--space-3,${3/4}rem))`,
        4:`margin-right:var(--space-4,${4/4}rem);margin-left:var(--space-4,${4/4}rem)`,
        '-4':`margin-right:calc( -1 * var(--space-4,${4/4}rem));margin-left:calc( -1 * var(--space-4,${4/4}rem))`,
        5:`margin-right:var(--space-5,${5/4}rem);margin-left:var(--space-5,${5/4}rem)`,
        '-5':`margin-right:calc( -1 * var(--space-5,${5/4}rem));margin-left:calc( -1 * var(--space-5,${5/4}rem))`,
        6:`margin-right:var(--space-6,${6/4}rem);margin-left:var(--space-6,${6/4}rem)`,
        '-6':`margin-right:calc( -1 * var(--space-6,${6/4}rem));margin-left:calc( -1 * var(--space-6,${6/4}rem))`,
        7:`margin-right:var(--space-7,${7/4}rem);margin-left:var(--space-7,${7/4}rem)`,
        '-7':`margin-right:calc( -1 * var(--space-7,${7/4}rem));margin-left:calc( -1 * var(--space-7,${7/4}rem))`,
        8:`margin-right:var(--space-8,${8/4}rem);margin-left:var(--space-8,${8/4}rem)`,
        '-8':`margin-right:calc( -1 * var(--space-8,${8/4}rem));margin-left:calc( -1 * var(--space-8,${8/4}rem))`,
        9:`margin-right:var(--space-9,${9/4}rem);margin-left:var(--space-9,${9/4}rem)`,
        '-9':`margin-right:calc( -1 * var(--space-9,${9/4}rem));margin-left:calc( -1 * var(--space-9,${9/4}rem))`,
        10:`margin-right:var(--space-10,${10/4}rem);margin-left:var(--space-10,${10/4}rem)`,
        '-10':`margin-right:calc( -1 * var(--space-10,${10/4}rem));margin-left:calc( -1 * var(--space-10,${10/4}rem))`,
     
    },
},

'margin-y':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `margin-top:var(${y});margin-bottom:var(${y})`;
        }
        const value=y.replace(/--/g,'-M').split('-');
        if(value.length===3){
            return `margin-top:${value[1].replace("M",'-')};margin-bottom:${value[2].replace("M",'-')}`;
        }else if(value.length===2){
            return `margin-top:${value[1].replace("M",'-')};margin-bottom:${value[1].replace("M",'-')}`;
        }
        // else{
        //     return `margin-top:${y};margin-bottom:${y}`;
        // }
        },
    groups:{
        0:"margin-top:0;margin-bottom:0",
        1:`margin-top:var(--space-1,${1/4}rem);margin-bottom:var(--space-1,${1/4}rem)`,
        '-1':`margin-top:calc( -1 * var(--space-1,${1/4}rem));margin-bottom:calc( -1 * var(--space-1,${1/4}rem))`,
        2:`margin-top:var(--space-2,${2/4}rem);margin-bottom:var(--space-2,${2/4}rem)`,
        '-2':`margin-top:calc( -1 * var(--space-2,${2/4}rem));margin-bottom:calc( -1 * var(--space-2,${2/4}rem))`,
        3:`margin-top:var(--space-3,${3/4}rem);margin-bottom:var(--space-3,${3/4}rem)`,
        '-3':`margin-top:calc( -1 * var(--space-3,${3/4}rem));margin-bottom:calc( -1 * var(--space-3,${3/4}rem))`,
        4:`margin-top:var(--space-4,${4/4}rem);margin-bottom:var(--space-4,${4/4}rem)`,
        '-4':`margin-top:calc( -1 * var(--space-4,${4/4}rem));margin-bottom:calc( -1 * var(--space-4,${4/4}rem))`,
        5:`margin-top:var(--space-5,${5/4}rem);margin-bottom:var(--space-5,${5/4}rem)`,
        '-5':`margin-top:calc( -1 * var(--space-5,${5/4}rem));margin-bottom:calc( -1 * var(--space-5,${5/4}rem))`,
        6:`margin-top:var(--space-6,${6/4}rem);margin-bottom:var(--space-6,${6/4}rem)`,
        '-6':`margin-top:calc( -1 * var(--space-6,${6/4}rem));margin-bottom:calc( -1 * var(--space-6,${6/4}rem))`,
        7:`margin-top:var(--space-7,${7/4}rem);margin-bottom:var(--space-7,${7/4}rem)`,
        '-7':`margin-top:calc( -1 * var(--space-7,${7/4}rem));margin-bottom:calc( -1 * var(--space-7,${7/4}rem))`,
        8:`margin-top:var(--space-8,${8/4}rem);margin-bottom:var(--space-8,${8/4}rem)`,
        '-8':`margin-top:calc( -1 * var(--space-8,${8/4}rem));margin-bottom:calc( -1 * var(--space-8,${8/4}rem))`,
        9:`margin-top:var(--space-9,${9/4}rem);margin-bottom:var(--space-9,${9/4}rem)`,
        '-9':`margin-top:calc( -1 * var(--space-9,${9/4}rem));margin-bottom:calc( -1 * var(--space-9,${9/4}rem))`,
        10:`margin-top:var(--space-10,${10/4}rem);margin-bottom:var(--space-10,${10/4}rem)`,
        '-10':`margin-top:calc( -1 * var(--space-10,${10/4}rem));margin-bottom:calc( -1 * var(--space-10,${10/4}rem))`,
     
    },
},
'my':{
    type:'group',
    compiler:(y)=>{
        if(/^--[a-zA-Z]/.test(y)){
            return `margin-top:var(${y});margin-bottom:var(${y})`;
        }
        const value=y.replace(/--/g,'-M').split('-');
        if(value.length===3){
            return `margin-top:${value[1].replace("M",'-')};margin-bottom:${value[2].replace("M",'-')}`;
        }else if(value.length===2){
            return `margin-top:${value[1].replace("M",'-')};margin-bottom:${value[1].replace("M",'-')}`;
        }
        // else{
        //     return `margin-top:${y};margin-bottom:${y}`;
        // }
        },
    groups:{
        0:"margin-top:0;margin-bottom:0",
        1:`margin-top:var(--space-1,${1/4}rem);margin-bottom:var(--space-1,${1/4}rem)`,
        '-1':`margin-top:calc( -1 * var(--space-1,${1/4}rem));margin-bottom:calc( -1 * var(--space-1,${1/4}rem))`,
        2:`margin-top:var(--space-2,${2/4}rem);margin-bottom:var(--space-2,${2/4}rem)`,
        '-2':`margin-top:calc( -1 * var(--space-2,${2/4}rem));margin-bottom:calc( -1 * var(--space-2,${2/4}rem))`,
        3:`margin-top:var(--space-3,${3/4}rem);margin-bottom:var(--space-3,${3/4}rem)`,
        '-3':`margin-top:calc( -1 * var(--space-3,${3/4}rem));margin-bottom:calc( -1 * var(--space-3,${3/4}rem))`,
        4:`margin-top:var(--space-4,${4/4}rem);margin-bottom:var(--space-4,${4/4}rem)`,
        '-4':`margin-top:calc( -1 * var(--space-4,${4/4}rem));margin-bottom:calc( -1 * var(--space-4,${4/4}rem))`,
        5:`margin-top:var(--space-5,${5/4}rem);margin-bottom:var(--space-5,${5/4}rem)`,
        '-5':`margin-top:calc( -1 * var(--space-5,${5/4}rem));margin-bottom:calc( -1 * var(--space-5,${5/4}rem))`,
        6:`margin-top:var(--space-6,${6/4}rem);margin-bottom:var(--space-6,${6/4}rem)`,
        '-6':`margin-top:calc( -1 * var(--space-6,${6/4}rem));margin-bottom:calc( -1 * var(--space-6,${6/4}rem))`,
        7:`margin-top:var(--space-7,${7/4}rem);margin-bottom:var(--space-7,${7/4}rem)`,
        '-7':`margin-top:calc( -1 * var(--space-7,${7/4}rem));margin-bottom:calc( -1 * var(--space-7,${7/4}rem))`,
        8:`margin-top:var(--space-8,${8/4}rem);margin-bottom:var(--space-8,${8/4}rem)`,
        '-8':`margin-top:calc( -1 * var(--space-8,${8/4}rem));margin-bottom:calc( -1 * var(--space-8,${8/4}rem))`,
        9:`margin-top:var(--space-9,${9/4}rem);margin-bottom:var(--space-9,${9/4}rem)`,
        '-9':`margin-top:calc( -1 * var(--space-9,${9/4}rem));margin-bottom:calc( -1 * var(--space-9,${9/4}rem))`,
        10:`margin-top:var(--space-10,${10/4}rem);margin-bottom:var(--space-10,${10/4}rem)`,
        '-10':`margin-top:calc( -1 * var(--space-10,${10/4}rem));margin-bottom:calc( -1 * var(--space-10,${10/4}rem))`,
      
    },
},

// ---------------------x-custom-compiler

'x-row':{
    type:'group',
    compiler:(value)=>{
        return `--x-row-gap:${value.trim()?value.replace(/^-(\d)/,'$1'):'16px'};display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,${value.replace(/^-(\d)/,'$1')}) * -0.5);margin-right:calc(var(--x-row-gap,${value.replace(/^-(\d)/,'$1')}) * -0.5);`;
    },
    groups:{
        'xs':`--x-row-gap:4px;display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,4px) * -0.5);margin-right:calc(var(--x-row-gap,4px) * -0.5);`,
        'sm':`--x-row-gap:8px;display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,8px) * -0.5);margin-right:calc(var(--x-row-gap,8px) * -0.5);`,
        'md':`--x-row-gap:16px;display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,16px) * -0.5);margin-right:calc(var(--x-row-gap,16px) * -0.5);`,
        'lg':`--x-row-gap:24px;display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,24px) * -0.5);margin-right:calc(var(--x-row-gap,24px) * -0.5);`,
        'xl':`--x-row-gap:32px;display:flex;flex-wrap:wrap;margin-left:calc(var(--x-row-gap,32px) * -0.5);margin-right:calc(var(--x-row-gap,32px) * -0.5);`,
    },
},

'x-col':{
    type:'group',
    compiler:(value)=>{
        return `--x-col-width:${value.replace(/^-(\d)/,'$1')};padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5);box-sizing:border-box;flex:0 0 var(--x-col-width,${value.replace(/^-(\d)/,'$1')});max-width:var(--x-col-width,${value.replace(/^-(\d)/,'$1')});`;
    },
    groups:{
        '1':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 8.333%;max-width:8.333%;`,
       '2':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 16.6667%;max-width:16.6667%;`,
       '3':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 25%;max-width:25%;`,
       '4':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 33.3333%;max-width:33.3333%;`,
       '5':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 41.6667%;max-width:41.6667%;`,
       '6':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 50%;max-width:50%;`,
       '7':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 58.3333%;max-width:58.3333%;`,
       '8':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 66.6667%;max-width:66.6667%;`,
       '9':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 75%;max-width:75%;`,
        '10':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 83.3333%;max-width:83.3333%;`,
        '11':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 91.6667%;max-width:91.6667%;`,
        '12':`padding-left:calc(var(--x-row-gap,16px) * 0.5);padding-right:calc(var(--x-row-gap,16px) * 0.5); box-sizing:border-box;flex:0 0 100%;max-width:100%;`,
    },

},
// 'x-col-responsive':{
//     type:'statement',
//     statement:`[]`,

// },
'x-square':{
    type:'group',
    compiler:(value)=>{
        // case i : --var:value;
        let v='';
        
       if(/^--[a-zA-Z]/.test(value)){
        v=cssVarWithDefault(value)||'';
       }else{
        v=value.replace(/^-([-]?[\d])/g,'$1').replace(/([\d])p$/,'$1%');    
       }
        const val=`calc(${v} - var(--x-square-shrink, 0px) + var(--x-square-grow, 0px))`
        return `width:${val};height:${val};flex: 0 0 ${val}`
        
    },
    groups:{
        '0':'width:0px;height:0px;flex: 0 0 0px',
        '1':`width:var(--space-1,${1/4}rem);height:var(--space-1,${1/4}rem);flex: 0 0 var(--space-1,${1/4}rem)`,
        '2':`width:var(--space-2,${2/4}rem);height:var(--space-2,${2/4}rem);flex: 0 0 var(--space-2,${2/4}rem)`,
        '3':`width:var(--space-3,${3/4}rem);height:var(--space-3,${3/4}rem);flex: 0 0 var(--space-3,${3/4}rem)`,
        '4':`width:var(--space-4,${4/4}rem);height:var(--space-4,${4/4}rem);flex: 0 0 var(--space-4,${4/4}rem)`,
        '5':`width:var(--space-5,${5/4}rem);height:var(--space-5,${5/4}rem);flex: 0 0 var(--space-5,${5/4}rem)`,
        '6':`width:var(--space-6,${6/4}rem);height:var(--space-6,${6/4}rem);flex: 0 0 var(--space-6,${6/4}rem)`,
        '7':`width:var(--space-7,${7/4}rem);height:var(--space-7,${7/4}rem);flex: 0 0 var(--space-7,${7/4}rem)`,
        '8':`width:var(--space-8,${8/4}rem);height:var(--space-8,${8/4}rem);flex: 0 0 var(--space-8,${8/4}rem)`,
        '9':`width:var(--space-9,${9/4}rem);height:var(--space-9,${9/4}rem);flex: 0 0 var(--space-9,${9/4}rem)`,
        '10':`width:var(--space-10,${10/4}rem);height:var(--space-10,${10/4}rem);flex: 0 0 var(--space-10,${10/4}rem)`,
        '12':`width:var(--space-12,${12/4}rem);height:var(--space-12,${12/4}rem);flex: 0 0 var(--space-12,${12/4}rem)`,
        '16':`width:var(--space-16,${16/4}rem);height:var(--space-16,${16/4}rem);flex: 0 0 var(--space-16,${16/4}rem)`,
        '20':`width:var(--space-20,${20/4}rem);height:var(--space-20,${20/4}rem);flex: 0 0 var(--space-20,${20/4}rem)`,
        '32':`width:var(--space-32,${32/4}rem);height:var(--space-32,${32/4}rem);flex: 0 0 var(--space-32,${32/4}rem)`,
        
        'xs':'width:4px;height:4px;flex: 0 0 4px',
        'sm':'width:8px;height:8px;flex: 0 0 8px',
        'md':'width:16px;height:16px;flex: 0 0 16px',
        'lg':'width:24px;height:24px;flex: 0 0 24px',
        'xl':'width:32px;height:32px;flex: 0 0 32px',
        'xxl':'width:64px;height:64px;flex: 0 0 64px',
    }
},

   'x-width':{
    type:'group',
    compiler:(value)=>{
        if(/^--[a-zA-Z]/.test(value)){
            if(value.includes(':')){
            const val=value.slice(value.indexOf(':'));// .replace(':','');
                const cssVar=value.replace(val,''); // .replace(':','');
                return `width:calc(var(${cssVar},${val.replace(':','')}) + var(--x-width-grow,0px) - var(--x-width-shrink,0px))`
            }
            return `width:calc(var(${value}) + var(--x-width-grow,0px) - var(--x-width-shrink,0px))`
            
        }
        return `width:calc(${value.replace(/^-([-]?[\d])/g,'$1')} + var(--x-width-grow,0px) - var(--x-width-shrink,0px))`
    },
   },
   'x-height':{
    type:'group',
    compiler:(value)=>{
        if(/^--[a-zA-Z]/.test(value)){
            if(value.includes(':')){
            const val=value.slice(value.indexOf(':')); // .replace(':','');
                const cssVar=value.replace(val,''); // .replace(':','');
                return `height:calc(var(${cssVar},${val.replace(':','')}) + var(--x-height-grow,0px) - var(--x-height-shrink,0px))`
            }
            return `height:calc(var(${value}) + var(--x-height-grow,0px) - var(--x-height-shrink,0px))`
            
        }
        return `height:calc(${value.replace(/^-([-]?[\d])/g,'$1')} + var(--x-height-grow,0px) - var(--x-height-shrink,0px))`;
    },
   },


}

export default cssCustomCompilers;


