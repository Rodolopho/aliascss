import getPropertyAndValue from "./returnPropertyAndValue.js";
import { customStaticClassNames } from "./static/customStaticClassNames.js";
import media,{createRegexForMedia} from "./prefix/responsive.js";
import {customColors} from './static/customColors.js'
import {customColorsRa} from './static/customColorsRA.js'
// import {customColors as customColors2} from './static/customColors2.js'
import {customColorsRadixUi} from './static/customColorsRadix.js'
import extractPrefix from './prefix/extractPrefix.js';
import extractMediaPrefix from './prefix/extractMediaPrefix.js';
import {createCompilerObj, extractProperty} from "./utils/createCompilerObj.js";
import config from "./config.js";
import cssProps from "./css-properties-all.js";
import { staticClassNamesAlias } from "./static/staticClassNamesAlias.js";
import { splitByCommaOutsideParens, matchTrailingGroup, splitTopLevel, joinGroupItem } from "./utils/helper.js";
import cssCustomCompilers from "./custom-css-compilers.js";
// import customGroups from './prebuild.js';
import postcss from "postcss";

const [staticClassNamesWithAlias, cssPropsWithAlias]=createCompilerObj(cssProps,config.globalValues);
const NAME = '[a-zA-Z_][\\w-]*(?:\\/[a-zA-Z_][\\w-]*)*';

const AS_EXPORT = new RegExp(
            `--as-(?<names>${NAME}|\\[${NAME}(?:,${NAME})*\\])$`
            );

// Built once per prefix value instead of on every class
let prefixCache: { prefix: string, re: RegExp } | null = null;
const prefixRegex = (prefix: string) => {
    if (!prefixCache || prefixCache.prefix !== prefix) {
        prefixCache = { prefix, re: new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-') };
    }
    return prefixCache.re;
};

// Classes that clearly tried to be AliasCSS (used for warnings only)
const ACSS_SYNTAX = /^[@_\[]|^--|--as-|\[.*\]$/;

// Safety check for a generated statement before it is emitted.
// A single bad statement must never damage the CSS that comes after it, so we reject:
//   - unbalanced (), [], {}     → would swallow or close the following rules / layers
//   - an unclosed quote         → the rest of the stylesheet becomes part of a string
//   - "/*" outside quotes       → opens a comment that hides everything after it
//   - "</style" anywhere        → ends an inline <style> tag in server-rendered HTML
//   - no "property:value" in {} → empty or meaningless rule
// Escaped characters (\( \[ \{ …) in selectors are skipped.
// (postcss.parse checked only syntax too, but put the whole parser in the browser bundle.)
export function isSafeCss(css: string): boolean {
    if (/<\/style/i.test(css)) return false;
    const stack: string[] = [];
    const pairs: { [k: string]: string } = { ')': '(', ']': '[', '}': '{' };
    let quote = '';
    for (let i = 0; i < css.length; i++) {
        const c = css[i];
        if (c === '\\') { i++; continue; }
        if (quote) {
            if (c === quote) quote = '';
            else if (c === '\n') return false;            // CSS strings can't span lines
            continue;
        }
        if (c === '"' || c === "'") { quote = c; continue; }
        if (c === '/' && css[i + 1] === '*') return false;
        if (c === '(' || c === '[' || c === '{') stack.push(c);
        else if (c in pairs && stack.pop() !== pairs[c]) return false;
    }
    return !quote && stack.length === 0 && /\{[^{}]*:[^{}]*\}/.test(css);
}


// ---- Authoring warnings (the CSS is still emitted; these point at likely mistakes) ----

// "+" or "-" without spaces inside calc()/min()/max()/clamp(): calc(100%-32px) is invalid CSS.
// var(...) is removed first so names like --space-2-5 don't trigger it.
const CALC_FN = /\b(?:calc|min|max|clamp)\(/;
const NO_SPACE_MATH = /(?:\d(?:%|[a-z]+)?|\))[+-](?=[\d.(]|var\b)/i;
function calcSpacingProblem(declaration: string): boolean {
    if (!CALC_FN.test(declaration)) return false;
    let d = declaration; let prev = '';
    while (d !== prev) { prev = d; d = d.replace(/var\([^()]*\)/g, '0'); }  // innermost var() first, kept as a number
    return NO_SPACE_MATH.test(d);
}

// A pseudo-class after these pseudo-elements never matches (::before:hover).
// Not included on purpose: ::file-selector-button, ::-webkit-scrollbar*, ::part() — those allow it.
const PSEUDO_ELEMENT_THEN_CLASS =
    /::(?:before|after|placeholder|marker|selection|first-line|first-letter|backdrop)(?=:[a-z])/;

export const compiler:{
    make:(a:string,b?:string,c?:boolean)=>string,
    group:(a:string,b:string,c?:boolean)=>string
    [key:string]:any
}={
    // cache will cache propertyAndValue
    cache:{propertyAndValue:{...customStaticClassNames}},
    groupNames: new Set<string>(),   // names defined by class-* groups and --as- exports
    // custom:{...{colors:{...customColors,...customColors2,...customColorsRadix}}},
    custom:{...{colors:{...customColors,...customColorsRadixUi,...customColorsRa}}},
    mediaSelector:{...media.target},
    mediaTest:null,
    staticClassNames:{...staticClassNamesAlias,...staticClassNamesWithAlias},
    cssProps:{...cssPropsWithAlias,...cssCustomCompilers},
    prefix:null,
    rawCSS:null,
    customGroupStatement:null,

    extend(data:{[key:string]:Property}){
        Object.keys(data).forEach((key)=>{
            if(data[key].hasOwnProperty('extend')){
                if(cssProps.hasOwnProperty(data[key].extend)){
                    Object.keys(cssProps[data[key].extend]).forEach((each)=>{
                        if(each==='values'){
                            data[key].values=[...cssProps[data[key].extend].values||[],...data[key].values||[]];
                        }else if(each==='compiler'){
                            data[key].compiler=cssProps[data[key].extend].compiler;
                        }

                    })
                 }
             }
        })
        const [staticClassNames, compiler]=createCompilerObj(data,config.globalValues);
        this.cssProps={...this.cssProps,...compiler};
        this.staticClassNames={...this.staticClassNames,...staticClassNames};
    },
    // className as another-name, bool->only return property and value
    make(className:string,as?:string, bool?:boolean){
        if (!as && this.groupNames.has(className)) return '';   // "card" is a group name, already emitted
    // … rest unchanged
        // --Group Statement  
        if(this.cssProps.hasOwnProperty(className)){
            if(this.cssProps[className].hasOwnProperty('type') && (this.cssProps[className].type==='statement') ){
                // before
                // return this.group(this.cssProps[className].statement, className);
                // after
                // return this.group(this.cssProps[className].statement, as ? as : className);
                return this.group(this.cssProps[className].statement, as ? as : className, false);
            }
            if(this.cssProps[className].hasOwnProperty('type') && (this.cssProps[className].type==='raw') ){
                return this.cssProps[className].statement;
            }
        }
        // Budle atomice class name in new 
        
        // --as-name  or  --as-[name1,name2,…]: compile the group once per name
        const asMatch = className.match(AS_EXPORT);
        if (asMatch?.groups?.names) {
            const body = className.slice(0, asMatch.index);
            const names = asMatch.groups.names.replace(/^\[|\]$/g, '').split(',');
            return names.map((name: string) => this.group(body, name)).join('');
        }

        
        let unPrefixedClassName=className;
        // check for [group-acss,]
        // old
        // const matchGroupCSS=className.match(/\[([^[]*)\]$/);
        // if(matchGroupCSS){
            
        //     const asString=splitByCommaOutsideParens(matchGroupCSS[1])
        //     // .split(',')
        //     .map(e=>(className.replace(matchGroupCSS[0],'')+"-").replace(/--$/,'-')+e.replace(/^--/,'-'))
        //     .join(' ');
        //     return this.group(asString,as?as:className);
        // }
        // --end old

        // New
        const grp = matchTrailingGroup(className);
        if (grp) {
            const asString = splitTopLevel(grp.body).map(e => joinGroupItem(grp.prefix, e)).join(' ');
            // return this.group(asString, as ? as : className);
            return this.group(asString, as ? as : className, false);
        }
        // EONEW
        let beforeClassNameSelector='';
        if (this.prefix) {
            const re = prefixRegex(this.prefix);
            if (!re.test(className)) return null;
            unPrefixedClassName = className.replace(re, '');
        }

        if(!this.mediaTest) this.mediaTest=createRegexForMedia(this.mediaSelector);

        // 1. check and extract Media prefix and return className with prefix treatment,
        let [ extractedMedia,workingClassName]:[string[],string]=extractMediaPrefix(unPrefixedClassName,this.mediaSelector,this.mediaTest);
        const mediaEX=extractedMedia;
        // lint escape for const
         extractedMedia=extractedMedia

        // 2. search for '&' which tells us to use selector before or after className
        if(workingClassName.match(/[&]/)){
           const[before,after]=workingClassName.split('&');
           beforeClassNameSelector=extractPrefix(before+"-display-none")[0]+" ";
           if(!beforeClassNameSelector.trim()){
                console.error('Not a valid AliasCSS className:'+className,'Make sure to provide valid css aliascss selector before "&" identifier');
                return null;
           }else{
            beforeClassNameSelector=beforeClassNameSelector.replace(/^([\s]?[+~>])(.*)/,"$2$1 ");
           }
           workingClassName=workingClassName.replace(before,'').replace('&','');
           
           
        }

        let [elementAndPseudo, important]=['','']
        // workingClassName=workingClassName.replace(/[_][\.]([a-zA-Z])/g,(s,e)=>"_"+'ACSS').replace(/[.]/g,"d").replace(/[%]/g,'p')

        // 3.  Process --important flag
        if(/(--imp|--important)$/.test(className)){
            important=' !important';
            workingClassName=workingClassName.replace(/(--imp|--important)$/,'');
        }
        // 4.  process Pseudo State
        const prefixPseudoElementAttribute=extractPrefix(workingClassName);
        workingClassName=prefixPseudoElementAttribute[1];
        elementAndPseudo=prefixPseudoElementAttribute[0];
        // ---------------------------------------------------------------------
        
        const pnv=workingClassName.replace(/^-([a-zA-Z])/,'$1');
        
        let result :any ='';
        // x-class
        
        //  if(/^(x-width|x-height)/.test(pnv)){
        //     const extract=getPropertyAndValue(pnv.replace('x-',''), this.cssProps, this.staticClassNames, this.custom,extractProperty);
        //     if(typeof extract === 'string'){
        //         const [p,v]=extract.split(':');
        //         if(p && v){
        //             result=`${p}:calc(${v} + var(--x-${p}-grow,0px) - var(--x-${p}-shrink,0px));`
        //         }
        //     }
         
        // }else 
        if(this.cache.propertyAndValue.hasOwnProperty(pnv)){
            result=this.cache.propertyAndValue[pnv];
        }else{
            try {
                result=getPropertyAndValue(pnv, this.cssProps, this.staticClassNames, this.custom,extractProperty);
            } catch (error) {
               console.log(error) 
            }
            
        }
        // if(result){
        //     className=className.replace(/([$.&%=\]\[@~:*#+\(\)\/^])/g,'\\$1');
        //     if(bool===true) return result;
        //     this.cache.propertyAndValue[pnv]=result;
        //     if(media){
        //         return `${media}{${
        //                beforeClassNameSelector+'.'+(as?as:className)+ elementAndPseudo
        //              }{${result}${important}}}`;
        //     }else{
        //         return `${beforeClassNameSelector}.${(as?as:className)}${elementAndPseudo}{${result}${important}}`;
        //     }

        // }else{
        //     console.log(`Unable to process ${className} [media:${media},pseudoSelector:${elementAndPseudo},imp:${important}]`)
        // }
        // ------------PostCSSParse

        if(result){
            let stm='';
            if (bool !== true) {
                const shown = as ? `${as} (${className})` : className;
                if (calcSpacingProblem(result)) {
                    console.warn(`AliasCSS: "${shown}": "+" and "-" need spaces in calc(), write _-_ e.g. calc(100%_-_32px)`);
                }
                if (PSEUDO_ELEMENT_THEN_CLASS.test(elementAndPseudo)) {
                    console.warn(`AliasCSS: "${shown}": "${elementAndPseudo.trim()}" never matches; put the state first, e.g. --hover--before`);
                }
            }
            className=(as?as:className).replace(/([$.&%=\]\[@~,:*#+\(\)\/^/</>\\|])/g,'\\$1');
            if(bool===true) return result;
            this.cache.propertyAndValue[pnv]=result;
            if(mediaEX.length){
                let [bf,af]=['',''];
                mediaEX.map((e)=>{
                    const mediaQuery=e.split('::::')[0];
                    const mediaPrefix=e.split('::::')[1].replace(/^@/,'');
                    if(['xs','sm','md','lg','xl','xxl'].indexOf(mediaPrefix)!==-1){
                         bf=bf+`@layer ${mediaPrefix}{ ${mediaQuery} {`;
                        af=af+"}}";
                    }else{
                        bf=bf+mediaQuery+"{ ";
                        af=af+"}";
                    }
                    
                })
                stm=`${bf}${
                       beforeClassNameSelector+'.'+className+ elementAndPseudo
                     }{${result}${important}}${af}`;
            }else{
                stm= `${beforeClassNameSelector}.${className}${elementAndPseudo}{${result}${important}}`;
            }
            try {
                postcss.parse(stm);
                    return stm;
                } catch (error) {
                    console.log('Not a Valid CSS Statement, PostCSS Parse:',className," => ",stm);
                }
            // if (isSafeCss(stm)) return stm;
            // console.warn(`AliasCSS: "${as ? as : className}" produced invalid CSS:`, stm);

        }else{
        // extractProperty returns [property, key] even when nothing matched, so test the property itself
        const looksLikeAcss = ACSS_SYNTAX.test(className) || !!extractProperty(pnv, this.cssProps)[0];
        if (!this.groupDepth && (looksLikeAcss || config.debug)) {
            console.warn(`AliasCSS: can't compile "${className}"`);
        }
            // console.log(`Unable to process ${className} [media:${mediaEX},pseudoSelector:${elementAndPseudo},imp:${important}]`)
        }

    },
    makeNested(className:string,as?:string, bool?:boolean){
        // --Group Statement  
        if(this.cssProps.hasOwnProperty(className)){
            if(this.cssProps[className].hasOwnProperty('type') && (this.cssProps[className].type==='statement') ){
                return this.group(this.cssProps[className].statement,className);
            }
            if(this.cssProps[className].hasOwnProperty('type') && (this.cssProps[className].type==='raw') ){
                return this.cssProps[className].statement;
            }
        } 
        // inline-group
        if(/--as-[a-zA-Z0-9-_]+$/.test(className)){
            const asMatch=className.match(/--as-([a-zA-Z0-9-_]+)$/)??[null,null];
            if(asMatch[0] && asMatch[1]){
                return this.group(className.replace(asMatch[0],''),asMatch[1]);
            }
                
            }

        
        let unPrefixedClassName=className;
        // check for [group-acss,]
        const matchGroupCSS=className.match(/\[([^[]*)\]$/);
        if(matchGroupCSS){
            
            const asString=splitByCommaOutsideParens(matchGroupCSS[1])
            // .split(',')
            .map(e=>(className.replace(matchGroupCSS[0],'')+(e.match(/[@_]/)?'':"-"))
            .replace(/--$/,'-')+
            e.replace(/^--/,'-'))
            .join(' ');
            return this.group(asString,as?as:className);
        }
        //
        let beforeClassNameSelector='';
        if(this.prefix && !className.match(new RegExp('^'+this.prefix+"[-]"))){
            return null;
            
        }else if(this.prefix){
            unPrefixedClassName=className.replace(new RegExp('^'+this.prefix+"[-]"),'');
        } 

        if(!this.mediaTest) this.mediaTest=createRegexForMedia(this.mediaSelector);

        // 1. check and extract Media prefix and return className with prefix treatment,
        let [ extractedMedia,workingClassName]:[string[],string]=extractMediaPrefix(unPrefixedClassName,this.mediaSelector,this.mediaTest);
        const mediaEX=extractedMedia;
        // lint escape for const
         extractedMedia=extractedMedia

        // 2. search for '&' which tells us to use selector before or after className
        if(workingClassName.match(/[&]/)){
           const[before,after]=workingClassName.split('&');
           beforeClassNameSelector=extractPrefix(before+"-display-none")[0]+" ";
           if(!beforeClassNameSelector.trim()){
                console.error('Not a valid AliasCSS className:'+className,'Make sure to provide valid css aliascss selector before "&" identifier');
                return null;
           }else{
            beforeClassNameSelector=beforeClassNameSelector.replace(/^([\s]?[+~>])(.*)/,"$2$1 ");
           }
           workingClassName=workingClassName.replace(before,'').replace('&','');
           
           
        }

        let [elementAndPseudo, important]=['','']
        // workingClassName=workingClassName.replace(/[_][\.]([a-zA-Z])/g,(s,e)=>"_"+'ACSS').replace(/[.]/g,"d").replace(/[%]/g,'p')

        // 3.  Process --important flag
        if(/(-i|--important)$/.test(className)){
            important=' !important';
            workingClassName=workingClassName.replace(/(-i|--important)$/,'');
        }
        // 4.  process Pseudo State
        const prefixPseudoElementAttribute=extractPrefix(workingClassName);
        workingClassName=prefixPseudoElementAttribute[1];
        elementAndPseudo=prefixPseudoElementAttribute[0];
        // ---------------------------------------------------------------------
        
        const pnv=workingClassName.replace(/^-([a-zA-Z])/,'$1');
        
        let result :any ='';
        // x-class
        
        //  if(/^(x-width|x-height)/.test(pnv)){
        //     const extract=getPropertyAndValue(pnv.replace('x-',''), this.cssProps, this.staticClassNames, this.custom,extractProperty);
        //     if(typeof extract === 'string'){
        //         const [p,v]=extract.split(':');
        //         if(p && v){
        //             result=`${p}:calc(${v} + var(--x-${p}-grow,0px) - var(--x-${p}-shrink,0px));`
        //         }
        //     }
         
        // }else 
        if(this.cache.propertyAndValue.hasOwnProperty(pnv)){
            result=this.cache.propertyAndValue[pnv];
        }else{
            try {
                result=getPropertyAndValue(pnv, this.cssProps, this.staticClassNames, this.custom,extractProperty);
            } catch (error) {
               console.log(error) 
            }
            
        }
        // if(result){
        //     className=className.replace(/([$.&%=\]\[@~:*#+\(\)\/^])/g,'\\$1');
        //     if(bool===true) return result;
        //     this.cache.propertyAndValue[pnv]=result;
        //     if(media){
        //         return `${media}{${
        //                beforeClassNameSelector+'.'+(as?as:className)+ elementAndPseudo
        //              }{${result}${important}}}`;
        //     }else{
        //         return `${beforeClassNameSelector}.${(as?as:className)}${elementAndPseudo}{${result}${important}}`;
        //     }

        // }else{
        //     console.log(`Unable to process ${className} [media:${media},pseudoSelector:${elementAndPseudo},imp:${important}]`)
        // }
        // ------------PostCSSParse

        if(result){
            let stm='';
            className=(as?as:className).replace(/([$.&%=\]\[@~,:*#+\(\)\/^/</>\\])/g,'\\$1');
            if(bool===true) return result;
            this.cache.propertyAndValue[pnv]=result;
            if(mediaEX.length){
                let [bf,af]=['',''];
                mediaEX.map((e)=>{
                    const mediaQuery=e.split('::::')[0];
                    const mediaPrefix=e.split('::::')[1].replace(/^@/,'');
                    if(['xs','sm','md','lg','xl','xxl'].indexOf(mediaPrefix)!==-1){
                         bf=bf+`@layer ${mediaPrefix}{ ${mediaQuery} {`;
                        af=af+"}}";
                    }else{
                        bf=bf+mediaQuery+"{ ";
                        af=af+"}";
                    }
                    
                })
                stm=`${bf}${
                       beforeClassNameSelector+'.'+className+ elementAndPseudo
                     }{${result}${important}}${af}`;
            }else{
                stm= `${beforeClassNameSelector}.${className}${elementAndPseudo}{${result}${important}}`;
            }

            // Check if the generated statement is valid CSS using PostCSS parser
            try {
                postcss.parse(stm);
                    return stm;
                } catch (error) {
                    console.log('Not a Valid CSS Statement, PostCSS Parse:',stm);
                }

            // if (isSafeCss(stm)) return stm;
            // console.log('Not a Valid CSS Statement:', stm);

        }else{
            console.log(`Unable to process ${className} [media:${mediaEX},pseudoSelector:${elementAndPseudo},imp:${important}]`)
        }

    },
    // groupSingle(str:string, as:string){
    //     let pnv='';


    // },

    group(str:string, as:string,register=true){
        if (register && as) this.groupNames.add(as);
    
        let statement='';
        const failed: string[] = [];
        this.groupDepth = (this.groupDepth || 0) + 1;
        try {
            [...str.trim().split(/\s+/)].forEach((e)=>{
                if (!e) return;
                const getEachClassNameCompiled=this.make(e,as);
                if(getEachClassNameCompiled) statement += getEachClassNameCompiled + ' \n';
                else failed.push(e);
            });
        } finally {
            this.groupDepth--;
        }
        // Items inside a group or statement are always meant as AliasCSS, so always report them
        if (failed.length) {
            console.warn(`AliasCSS: in "${as}", could not compile: ${failed.join(', ')}`);
        }
        return statement;
    },
    groupMulti(str:string, as:string){
        
        let statement='.'+as+'{\n';
        [...str.trim().split(/\s+/)].forEach((e)=>{
            const getEachClassNameCompiled=this.make(e,as,true);
            if(getEachClassNameCompiled) statement += getEachClassNameCompiled + '; \n';
        })

        return statement+'}';
    },
    prebuild(a: string | { [key: string]: string }, b: string) {
        if (typeof a === 'object') {
        for (const key in a) {
            if (a.hasOwnProperty(key)) this.cache.propertyAndValue[key] = a[key];
        }
        } else {
        if (a && b) {
            this.cache.propertyAndValue[a] = b;
        }
        }
    },
    groupForJs(str: string, bool: boolean) {
        if (!str.trim()) return '';
        const jsStyle: { [key: string]: any } = {};
        const list = str.trim().split(/\s+/);
        list.forEach((e:string) => {
        let pNv: any = '';
        if (this.cache.propertyAndValue.hasOwnProperty(e)) {
            pNv = this.cache.propertyAndValue[e];
        } else {
            pNv = getPropertyAndValue(e,this.cssProps,this.staticClassNames, this.custom, extractProperty);
            if (pNv) this.cache.propertyAndValue[e] = pNv;
        }
        if (!pNv) return '';
        const result = pNv.split(':');
        if (result.length === 2) {
            const key = result[0].replace(/-([a-z])/g, (e:string, a:string) => {
            return a.toUpperCase();
            });
            let value: string |number  = bool === true ? result[1].replace(/px$/g, '') : result[1];
            if (typeof value === 'string' && value.trim().match(/^[\d\.]+$/)) {
                value = parseFloat(value.toString());
            }

            jsStyle[key] = value;
        }
        });

        return jsStyle;
  },
  // obj:{'container':'p20px m-12pxx, 'section':'mt16px'}
  groupObj(obj: { [key: string]: string }) {
    if (typeof obj !== 'object') return false;
    let statement = '';

    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const result = this.group(obj[key], key);
        if (result) {
          statement += result + '\n';
        }
      }
    }
    return statement;
  },    

addCustom(name: string, obj: { [key: string]: string }) {
     name=(name==='color'?'colors':name);
    if (typeof obj === 'object') {
      if (!this.custom[name]) this.custom[name] = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) this.custom[name][key] = obj[key];
      }
    }
  },
addMedia(obj:{[key:string]:string}){
    this.mediaSelector={...this.mediaSelector,...obj}
},
addPseudo(obj:{[key:string]:string}){
    // this.mediaSelector={...this.mediaSelector,...obj}
},
// styleToAliascss(value:string,bool:boolean){
//     let classValue='';
//     let styleValue='';
//     value.split(/\s*;\s*/).forEach((each)=>{
//         const [property,value]=each.match(/:/)?each.split(':'):['',''];
//         if(property && value){
//             if(cssProps.hasOwnProperty(property.trim())){
//                 classValue+=`${(bool===true && cssProps[property.trim()].alias)?cssProps[property.trim()].alias:property}-${
//                 value.trim().replace(/['"]/g, '').replace(/#/g, '').replace(/\((^\()\)/g, (m,s)=>'-'+s.replace(/[\s]*,[\s]*/g,'-'))
//                  .replace(/\s/g, '-').replace(/^var---/g,'-').replace(/-var-/g,'')
//                 }`
//             }else{
//                 styleValue+=each+'; ';
//             }

//         }else {
//              styleValue+=each+'; ';
//         }
       
//     })
// }
};

// ----------------------------------Extras

type Property = {
    alias?:string,
    type?:string,
    values?:string[]|[],
    compiler?:(...args: any[]) => any,
    [key:string]:any
    

}


// compiler.staticClassNames={...helper().generateStaticClassNames(compiler.cssProps,config['css-global-values'])};
// compiler.addCustom('color',customColors)