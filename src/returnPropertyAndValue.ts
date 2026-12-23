import compileDashedIdent, { isDashedIdentProperty } from './compilers/dashedIdent.js';
import { maskDashedIdentArgs, DASHED_IDENT_FUNCTIONS } from './utils/helper.js';

type Property = {
    alias?:string,
    property?: string,
    type?:string,
    values?:string[],
    groups?:{[key:string]:string}
    // compiler?:(a:string, b:{ [key: string]: { [key: string]: string}})=>any,
    compiler?:(...args: any[]) => any,

}

/**
 * A value written after ":" has no separator dash, but property compilers expect the value
 * exactly as it follows the property in a normal class: "-8px" in m-8px (dash = separator),
 * "--8px" in m--8px (negative). Put the separator back so ":-8px" compiles like m--8px.
 * ":--8px" is accepted as negative too.
 */
const asClassValue = (value: string) => '-' + value.replace(/^--(?=[\d.])/, '-');
// -anchor(…), -anchor-size(…), -color(…) written in the dash form
const DASHED_FN_VALUE_RE = new RegExp(`^-(?:${[...DASHED_IDENT_FUNCTIONS]
    .sort((a, b) => b.length - a.length)
    .map(f => f.replace(/-/g, '\\-'))
    .join('|')})\\(.*\\)$`);
const calcValue=(value:string)=>value.replace(/([-+/*])([\d]|var\(|calc\()/g,' $1 $2').replace(/_/g,' ');
// Keep var(…) and vendor names (-webkit-box) as written while fn rewrites the rest.
const keepVarAndVendor = (value: string, fn: (v: string) => string): string => {
    const kept: string[] = [];
    const keep = (m: string) => `V\uE000${kept.push(m) - 1}\uE000`;
    const restore = (s: string): string => s.replace(/V\uE000(\d+)\uE000/g, (_, i) => restore(kept[+i]));
    let v = value; 
    let prev = '';
    while (v !== prev) { prev = v; v = v.replace(/\bvar\([^()]*\)/g, keep); }   // innermost var() first
    v = v.replace(/(^|[^\w])(-(?:webkit|moz|ms)-[\w-]+)/g, (_, before, name) => before + keep(name));
    return restore(fn(v));
};

// "--a" → var(--a), "--a:4px" → var(--a, 4px), "--a:--b:4px" → var(--a, var(--b, 4px))
const nestedVar = (value: string, compiler: ((...args: any[]) => any) | null | undefined, custom: any): string => {
    const i = value.indexOf(':');
    if (i === -1) return (value.includes('/') && compiler && compiler(value, custom)) || `var(${value})`;   // "/": color alpha
    const next = value.slice(i + 1);
    let fallback: string;
    if (/^--[a-zA-Z]/.test(next)) fallback = nestedVar(next, compiler, custom);
    else if (/^calc\(/.test(next)) fallback = calcValue(next);
    else fallback = (compiler && compiler(asClassValue(next), custom)) || next;
    return `var(${value.slice(0, i)},${fallback})`;
};

/** Value clean-up used when no compiler handles the value (same rules as before, sign-safe). */
const fallbackValue = (value: string) =>
    asClassValue(value)
        .replace(/[-]([-]?[\w])/g, ' $1')
        .trimStart()                                   // drop the separator before keyword fixes below
        .replace(/([\d])d([\d])/g, '$1.$2').replace(/([\d])p[\s]/g, "$1% ").replace(/([\d])p$/, "$1%").replace(/[\s]by[\s]/g, ' / ')
        .replace(/auto flow/g, 'auto-flow')
        .replace(/__/g, " ")
        .replace(/[\s](mix|cmyk|set|gradient|bezier|content|shadow|rotate|dark|conic|linear|radial)/g, '-$1');

/**
 * @param className : string
 * @param cssPropertiesWithAlias: Compiler Object 
 * @param staticClassNames : StaticClassNames
 * @param custom : custom values for color, font, etc
 * @param extractProperty :extractProperty(className:string,cssPropertiesWithAlias:{[key:string]:Property})=>[Property,string] 
 * @param bool : return[property,value] or property:value
 * @returns {string[]|null|{}}
 * 
 */
export default function getPropertyAndValue(
    className: string,
    cssPropertiesWithAlias: {[key:string]:Property},
    staticClassNames: {[key:string]:string},
    custom: {[key:string]:{[key:string]:string}},
    extractProperty: any,
    bool: boolean = false
): string[]|null|{} {
    const { value: masked, unmask } = maskDashedIdentArgs(className);
    const result = compilePropertyAndValue(masked, cssPropertiesWithAlias, staticClassNames, custom, extractProperty, bool);
    if (masked === className) return result;                       // nothing masked: fast path
    if (typeof result === 'string') return unmask(result);
    if (Array.isArray(result)) return result.map(r => typeof r === 'string' ? unmask(r) : r);
    return result;
}

export  function compilePropertyAndValue(
    className:string, 
     cssPropertiesWithAlias:{[key:string]:Property},
      staticClassNames:{[key:string]:string},
      custom:{[key:string]:{[key:string]:string}},
      extractProperty:any, // (a:string,b:{[key:string]:Property})=>[Property,string],
      bool:boolean=false
      ): string[]|null|{} {
        

    // Case 1 StaticClassNames
    if(staticClassNames.hasOwnProperty(className)){
        return staticClassNames[className];
    }
   // Leading-dot decimals: ".5" → "0.5" (o-.5, m-.5rem, --x-o:.5, scale(.5)). 0.5 is the documented form.
    // Only a dot after a non-word character changes, so "1.5", "0d5", "x.5" and "_.5" stay as written.
    className = className.replace(/(^|[^\w.])\.(\d)/g, '$10.$2');

    // case 2  defining css-variable as className 

    if(className.startsWith('--') && className.includes(':')){
        let value=className.slice(className.indexOf(':')).replace(':','');
        const property=className.replace(value,'').replace(':','');
       
        let possiblePropsName='';
        const camelCasePropertyHint=property.match(/[A-Z][a-z0-9]*$/)?.[0];
        if(camelCasePropertyHint){
             possiblePropsName=camelCasePropertyHint.toLowerCase();
            
        }else{
             possiblePropsName=property.slice(property.lastIndexOf('-')+1);     
        }

        // let compiler=null;
        // if(cssPropertiesWithAlias.hasOwnProperty(possiblePropsName) && cssPropertiesWithAlias[possiblePropsName].hasOwnProperty('compiler') && typeof cssPropertiesWithAlias[possiblePropsName].compiler === 'function'){
        //     compiler =cssPropertiesWithAlias[possiblePropsName].compiler;
            
        // }
        let compiler=null;
        const hint=cssPropertiesWithAlias[possiblePropsName];
        if(hint && hint.type!=='group' && typeof hint.compiler==='function'){
            compiler=hint.compiler;
        }
     
        // if value is function i.e --some-var:(12px,red,blue);
                    if(/^\(.+\)[_]?$/.test(value)){
                        if(value.match(/_$/)){
                            // replace --[name] with var(--[name])
                            const val=value.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                            .replace(/^[(]/,'').replace(/_$/,'').replace(/[)]$/,'')
                            .replace(/,/g,', ');
                            value=val.replace(/_/g,' ');
                        }else{
                            
                            const val=value.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                            .replace(/^[(]/,'').replace(/[)]$/,'')
                            // .replace(/,/g,' ');
                            .replace(/,/g,', ');
                           // value=val.replace(/_/g,' ');
                            value=val.replace(/\\_|_/g, (m) => (m === '_' ? ' ' : '_'));
;
                        }
                        return bool?[property, value]: property+":"+ value;
                    }

                    //
            // case 1: CSS Variable inside css variable
            if(/^calc/.test(value)){
                const v=calcValue(value);
                return bool?[property,v]:property+":"+v;
            }

        // case 2: CSS variable in side css variable
            if(/^--[a-zA-Z]/.test(value)){
                if(value.includes(':')){
                    let val=value.slice(value.indexOf(':')).replace(':','');
                    const cssVar=value.replace(val,'').replace(':','');
                    if (/^--[a-zA-Z]/.test(val)) val = nestedVar(val, compiler, custom);
                    else if (compiler && typeof compiler === 'function') {   
                    // if(compiler && typeof compiler === 'function'){
                        const v=compiler(asClassValue(val) ,custom);
                        val=v?v:val;
                    }
                    return  bool?[property,"var("+cssVar + ','+ val+')']:property+": var("+cssVar + ','+ val+ ')';
                }else if(compiler && compiler.name==='color'){
                    return bool?[property,compiler(value)]:property+":"+ compiler(value);
                }
                
                return  bool?[property,"var("+value + ')']:property+": var("+value+ ')';
                
            }else{
            // If has text in end 
            if(/text$/.test(property)){
                const v='"'+value.replace(/([_]?)[_]/g,'$1 ').replace(/_[\s]/g,'_')+'"';
                 return  bool?[property,v]:property+":"+ v;
            }
            // Rest

            const v = compiler && typeof compiler === 'function' ? compiler(asClassValue(value), custom) : null;
            // value = v ? v : fallbackValue(value);
            value = v ? v : keepVarAndVendor(value, fallbackValue);
            
            return bool?[property,value]:property+":"+value;
            
            }
    }
    // End of CSS-variable as a className

     
    const [property, propertyKey]=extractProperty(className,cssPropertiesWithAlias);
    //  console.log(propertyKey,'ttt',property,className)
    if(property){
        
        // check for type='group'
        if(property.hasOwnProperty('type') && property.type==="group"){
            const valuePortion=className.replace(propertyKey,'');
           
            if(property.hasOwnProperty('groups') && property.groups.hasOwnProperty(valuePortion.replace(/^-/,''))){
                return property.groups[valuePortion.replace(/^-/,'')];
            }
            return property.compiler(valuePortion,custom)|| '';
        }

        // --End of Group type
        const prop=property.property?property.property:propertyKey;

            // Properties whose values are --names, not CSS variables (anchor-name, timelines, …)
            
            if(isDashedIdentProperty(prop)){
               
                const value=compileDashedIdent(prop, className.replace(propertyKey, ''));
               
                if(value) return bool?[prop,value]:prop+":"+value;
            }

                  
            // Case 2: CSS Variables
            if (/--var--/.test(className)) {
                const splits: string[] = className.split(/--var--/);
                if(cssPropertiesWithAlias.hasOwnProperty(splits[0])){
                    if(splits[1].includes(':')){
                        let value=splits[1].slice(splits[1].indexOf(':')).replace(':','');
                        const cssVar=splits[1].replace(value,'').replace(':','');
                        if(/^calc\(/.test(value)){
                            return  bool?[prop,"var(--"+cssVar + ','+ calcValue(value)+')']: prop+": var(--"+cssVar + ','+ calcValue(value)+ ')';
                        }
                        if (/^--[a-zA-Z]/.test(value)) value = nestedVar(value, property.compiler, custom);
                        else if (property.hasOwnProperty('compiler') && typeof property.compiler === 'function') {
                            const val = property.compiler(asClassValue(value), custom);
                            value = val ? val : value;
                        }
                        if(property.hasOwnProperty('compiler') && typeof property.compiler === 'function'){
                            const val=property.compiler(asClassValue(value) ,custom);
                           value=val?val:value; 
                        }
                        return  bool?[prop,"var(--"+cssVar + ','+ value+')']: prop+": var(--"+cssVar + ','+ value+ ')';


                    }
                    return  bool?[prop,"var(--"+splits[1] + ')']: prop+": var(--"+splits[1] + ')';
                }
            } 

            const valuePortion=className.replace(propertyKey,'');
            // New Update function value
            if(/^\(.+\)[_]?$/.test(valuePortion)){
        
                if(valuePortion.match(/_$/)){
                    const val=valuePortion.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                    .replace(/^[(]/,'').replace(/_$/,'').replace(/[)]$/,'')
                    .replace(/,/g,', ')
                    .replace(/[_]/g,' ');
                    return bool?[prop,val]:prop+":"+val;
                }else{
                    
                    const val=valuePortion.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                    .replace(/^[(]/,'').replace(/[)]$/,'')
                    // .replace(/,/g,' ')
                    .replace(/,/g,', ')
                   // .replace(/[_]/g,' ');
                    .replace(/\\_|_/g, (m) => (m === '_' ? ' ' : '_'));

                    return bool?[prop,val]:prop+":"+ val;
                }

            }

            // case 3: rew var function
            if (/^-var\(/.test(valuePortion)) {
                 return bool?[prop,valuePortion.replace(/^-/,'')]:prop+":"+valuePortion.replace(/^-/,'');
            }

            // case 4: calc function
            if (/^-calc\(/.test(valuePortion)) {
                const v=calcValue(valuePortion.replace(/^-/,''));
                return bool?[prop,v]:prop+":"+v;
                //  return bool?[prop,valuePortion.replace(/^-/,'').replace(/([-+/*])([\d]|var\(|calc\()/g,' $1 $2')]:prop+":"+valuePortion.replace(/^-/,'').replace(/([-+/*])([\d]|var\(|calc\()/g,' $1 $2');
            }

            // case 4b: dash-form functions whose first arg may be a --name (anchor, anchor-size, color)
            if (DASHED_FN_VALUE_RE.test(valuePortion)) {
                const v = valuePortion.replace(/^-/, '').replace(/\\_|_/g, (m) => (m === '_' ? ' ' : '_'));
                return bool ? [prop, v] : prop + ":" + v;
            }
            
            // case 5: CSS variable without --var keyword
            
           
            if(/^--[a-zA-Z]/.test(valuePortion)){
                if(valuePortion.includes(':')){
                    
                    let value=valuePortion.slice(valuePortion.indexOf(':')).replace(':','');
                    const cssVar=valuePortion.replace(value,'').replace(':','');
                    // check if has :()

                    if(/^\(.+\)[_]?$/.test(value)){
                        if(value.match(/_$/)){
                            const val=value.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                            .replace(/^[(]/,'').replace(/_$/,'').replace(/[)]$/,'')
                            .replace(/,/g,', ');
                            value=val;
                        }else{
                            
                            const val=value.replace(/(?<!var\()(--[\w-]+)/g,'var($1)')
                            .replace(/^[(]/,'').replace(/[)]$/,'')
                            .replace(/,/g,' ');
                            value=val;
                        }
                        return bool?[prop,"var("+cssVar + ','+ value+')']: prop+": var("+cssVar + ','+ value+ ')';
                    }

                    //
                    if(/^calc\(/.test(value)){
                        return  bool?[prop,"var("+cssVar + ','+ calcValue(value)+')']: prop+": var("+cssVar + ','+ calcValue(value)+ ')';

                    }
                    if (/^--[a-zA-Z]/.test(value)) value = nestedVar(value, property.compiler, custom);
                    else if (property.hasOwnProperty('compiler') && typeof property.compiler === 'function') {
                         const val=property.compiler(asClassValue(value) ,custom);
                        value=val?val:value; 
                     }
                    return  bool?[prop,"var("+cssVar + ','+ value+')']: prop+": var("+cssVar + ','+ value+ ')';
                }

                if(/(background|color)$/.test(prop)){
                    if(cssPropertiesWithAlias.color.compiler && typeof cssPropertiesWithAlias.color.compiler === 'function') {
                            const value=cssPropertiesWithAlias.color.compiler(valuePortion,custom);
                            return  bool?[prop,value]:prop+":"+ value;
                    }
                      
                }
                
                return  bool?[prop,"var("+valuePortion + ')']:prop+": var("+valuePortion + ')';
            }
            if(property.hasOwnProperty('compiler') && typeof property.compiler === 'function'){
             
                // const value=property.compiler(valuePortion.replace(/^-/,'') ,custom);
                const value=property.compiler(valuePortion ,custom);
                // console.log(value,valuePortion,property)
               
                
                if(value && value !== '-'){
                    const val=value.replace(/([-]?)([\d]|10|11|12)col/g,(m:string,p1:string,p2:string)=>`${p1}${parseFloat(((100/12)*parseFloat(p2)).toFixed(6))}%`);
                    return bool?[prop,val]:prop+":"+val;
                }else{
                    
                    const asWritten = valuePortion.replace(/^-/, '');
                    if (!asWritten) return bool ? [null, null] : null;   // "fs", "adu", "c": a property with no value is not a class
                    console.warn(`AliasCSS: "${className}": couldn't compile the value "${asWritten}", used it as written`);
                    return bool ? [prop, asWritten] : prop + ":" + asWritten;
                }
            }else{
                // Saving Static Value 
                // return bool?[prop,valuePortion.replace(/^-/,'')+`  /* ***Warning:Might not be Valid value *** */`]:prop+":"+valuePortion.replace(/^-/,'')+`  /* ***Warning:Might not be Valid value *** */`;
            }
        }
        // Not an AliasCSS class (e.g. a plain "card-title"): stay quiet, compiler.ts decides whether to warn
    
    return bool?[null,null]:null;
}