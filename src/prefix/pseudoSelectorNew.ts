import prefix, { createRegexForPseudo } from './PseudoPrefixNew.js';
import extractPrefix from './extractPrefix.js';
import { splitTopLevel } from '../utils/helper.js';

// ---------------------------------------------------------------------------
// Built once at module load, not on every call
// ---------------------------------------------------------------------------
const pseudoMatch = createRegexForPseudo(prefix);

// Functional pseudos whose argument is an AliasCSS selector:
//   --not(…) --has(…) --Has(…) --is(…) --Is(…) --where(…) --Where(…) --hs(…) --w(…) --W(…) --n(…)
const FN_PSEUDO = /^-(-?(?:not|has|Has|is|Is|where|Where|hs|w|W|n))\(/;

// Functional pseudos whose argument is an nth formula (passed through as is):
//   --nth-child(2n+1) --nth-last-child(…) --nth-of-type(…) --nth-last-of-type(…)
//   --nc(…) --nlc(…) --nthot(…) --nlot(…)
const NTH_PSEUDO = /^-(-?n(?:th-child|th-last-child|th-last-of-type|th-of-type|c|lc|lot|thot))\(/;

// nth without parentheses, number or keyword after a dash:
//   --nth-child-3  --nth-last-child-2n  --nth-of-type-1  --nth-last-of-type-2
const NTH_DASH_LONG = /^(--nth-(?:child|last-child|of-type|last-of-type))-([0-9]+n?)(?=[-_])/;
//   --nc-3  --nlc-odd  --nthot-2n  --nlot-1
const NTH_DASH_SHORT = /^(--(?:nc|nlc|nthot|nlot))-([a-z0-9]+)(?=[-_])/;

// Selector pseudos without parentheses, one simple selector after a dash:
//   --not-first-child-…  --has_img-…  --is-…
const FN_DASH = /^-(-(?:not|has|Has|is|Is|where|Where|hs|w|W|n))([_-]+[a-zA-Z0-9.,]+)(?=[-_])/;

// --lang-en-…
const LANG_DASH = /^--lang-([a-zA-Z0-9]+)(?=[-_])/;

// Given the index of an opening "(", return [inside, rest after the matching ")"]
function splitBalanced(str: string, open: number): [string, string] | null {
    let depth = 0;
    for (let i = open; i < str.length; i++) {
        const ch = str[i];
        if (ch === '\\') { i++; continue; }          // skip escaped characters
        if (ch === '(') depth++;
        else if (ch === ')' && --depth === 0) return [str.slice(open + 1, i), str.slice(i + 1)];
    }
    return null;                                      // unbalanced: not a valid class
}

// Returns [rest of the class name, compiled pseudo selector] or null
export default function PseudoEleStateNew(data: string): string[] | null {
    if (!pseudoMatch.test(data)) return null;

    // 1. --not(…) --has(…) --is(…) --where(…): argument is itself an AliasCSS selector
    const fn = data.match(FN_PSEUDO);
    if (fn) {
        const parts = splitBalanced(data, fn[0].length - 1);
        if (!parts) return null;
        const [inner, rest] = parts;
        if (!inner) return [rest, ''];
        // Inside ( ), a bare word is an element: nav → _nav, h1,h2 → _h1,_h2
    const args = splitTopLevel(inner).map((a) => (/^[a-zA-Z]/.test(a) ? '_' + a : a)).join(',');
    const [result] = extractPrefix(args + '-display-none');
        // const [result] = extractPrefix(inner + '-display-none');
        return [rest, `${prefix['-' + fn[1]]}(${result})`];
    }

    // 2. --nth-child(…) --nc(…) …: argument passed through as is
    const nth = data.match(NTH_PSEUDO);
    if (nth) {
        const parts = splitBalanced(data, nth[0].length - 1);
        if (!parts) return null;
        const [inner, rest] = parts;
        return [rest, `${prefix['-' + nth[1]]}(${inner})`];
    }

    // 3. --nth-child-3 …
    let m = data.match(NTH_DASH_LONG) || data.match(NTH_DASH_SHORT);
    if (m) {
        return [data.slice(m[0].length), `${prefix[m[1]]}(${m[2]})`];
    }

    // 4. --not-first-child-… --has_img-…
    m = data.match(FN_DASH);
    if (m) {
        const [result] = extractPrefix(m[2] + '-display-none');
        return [data.slice(m[0].length), `${prefix['-' + m[1]]}(${result})`];
    }

    // 5. --lang-en-…
    m = data.match(LANG_DASH);
    if (m) {
        return [data.slice(m[0].length), `:lang(${m[1]})`];
    }

    // 6. Plain pseudo from the prefix map: --hover-… --before-…
    m = data.match(pseudoMatch);
    if (m && Object.prototype.hasOwnProperty.call(prefix, m[1])) {
        return [data.slice(m[1].length), prefix[m[1]]];
    }

    return null;
}
/* 
import prefix,{createRegexForPseudo} from './PseudoPrefixNew.js';
import extractPrefix from './extractPrefix.js';
// Built once, not on every call
const pseudoMatch = createRegexForPseudo(prefix);

// Functional pseudos that take a selector: --not( --has( --is( --where( …
const FN_PSEUDO  = /^-(-?(?:not|has|Has|is|Is|where|Where|hs|w|W|n))\(/;
// Functional pseudos that take an nth formula: --nth-child( --nc( …
const NTH_PSEUDO = /^-(-?n(?:th-child|th-last-child|th-last-of-type|th-of-type|c|lc|lot|ot))\(/;

// Given the index of an opening "(", return [inside, rest after the matching ")"]
function splitBalanced(str: string, open: number): [string, string] | null {
    let depth = 0;
    for (let i = open; i < str.length; i++) {
        const ch = str[i];
        if (ch === '\\') { i++; continue; }          // skip escaped characters
        if (ch === '(') depth++;
        else if (ch === ')' && --depth === 0) return [str.slice(open + 1, i), str.slice(i + 1)];
    }
    return null;                                      // unbalanced: not a valid class
}

export default function PseudoEleStateNew(data:string):string[]|null{
       if (!pseudoMatch.test(data)) return null;
        // --not(…) --has(…) --is(…) --where(…): the argument is itself an AliasCSS selector
    const fn = data.match(FN_PSEUDO);
    if (fn) {
        const parts = splitBalanced(data, fn[0].length - 1);
        if (!parts) return null;
        const [inner, rest] = parts;
        if (!inner) return [rest, ''];
        const [result] = extractPrefix(inner + '-display-none');
        return [rest, `${prefix['-' + fn[1]]}(${result})`];
    }

    // --nth-child(…) --nc(…) …: the argument is passed through as is
    const nth = data.match(NTH_PSEUDO);
    if (nth) {
        const parts = splitBalanced(data, nth[0].length - 1);
        if (!parts) return null;
        const [inner, rest] = parts;
        return [rest, `${prefix['-' + nth[1]]}(${inner})`];
    }
  

    const matchAndFunc=[
        {
            match:/^-([-]?(not|has|Has|is|Is|where|Where|n|hs|w|W))\((.+)\)/,
            func(value:string){
                const matched=value.match(this.match);
                const newData=matched?.[3];
                if(newData){
                    const[result,className]= extractPrefix(newData+'-display-none');
                    
                    return [value.replace(matched[0],''),`${prefix['-'+matched[1]]}(${result})`];
                }
                    return [value.replace(matched?.[0]?matched[0]:'',''),'']
                
            }
        },
        {
            match:/^-([-]?n(th(-child|-last-child|-last-of-type|-of-type)|c|lc|lot|ot))\((.+)\)/,
            func(value:string){
                const matched=value.match(this.match);
                return[value.replace(matched?.[0]?matched[0]:'',''),`${prefix['-'+matched?.[1]]}(${matched?.[4]})`]
            }
        },
    ];

    // accept (acss-selector)
    if(data.match(matchAndFunc[0].match)){
       
        return matchAndFunc[0].func(data);
    }

    if(data.match(matchAndFunc[1].match)){
       
        return matchAndFunc[1].func(data);
    }
 
    // case 1. nth
    if(/(^--nth(-child-|-last-child-|-last-of-type|-of-type-))([0-9]+[n]?)(?=[-|_])/.test(data)){
      const mch=data.match(/^(--nth(-child-|-last-child-|-last-of-type|-of-type-))([0-9]+[n]?)(?=[-|_])/);
      const cn=mch?.[0]?data.replace(mch[0],''):'';
      const alias=mch?.[1]?prefix[mch[1].replace(/-$/,'')]:'';
      const cont=mch?.[3];
      return [cn,`${alias}(${cont})`]
        // return pseudoHandlerNthChild(data,/(^--nth(-child-|-last-child-|-last-of-type|-of-type-))([0-9]+[n]?)(?=[-|_])/)
    }else if(/^(--(nc|nlc|nlot|nthot)-)([a-z0-9]+)(?=[-|_])/.test(data)){
        const mch=data.match(/^(--(n|nc|nlc|nlot|not)-)([a-z0-9]+)(?=[-|_])/);
        const cn=mch?.[0]?data.replace(mch[0],''):'';
        const alias=mch?.[1]?prefix[mch[1].replace(/-$/,'')]:'';
        const cont=mch?.[3];
        // console.log(data,cn,alias,mch)
        return [cn,`${alias}(${cont})`]
    }else if(/(^-(-not|-has|-Has|-is|-Is|-where|-Where|-n|-hs|-w|-W|-is)[-_])/.test(data)){
        
        const mch=data.match(/(^-(-not|-has|-Has|-is|-Is|-where|-Where|-n|-hs|-w|-W|-is)([_-]+[a-zA-Z0-9\.,]+)(?=[-|_]))/);
       
        const cn=mch?.[1]?data.replace(mch[1],''):'';
        const alias=mch?.[2]?prefix['-'+mch[2].replace(/-$/,'')]:'';
        const cont:string|undefined=PseudoEleStateNew(mch?.[3]+'-dn')?.[1];
        const[result,className]= extractPrefix(mch?.[3]+'-display-none');
        // console.log('PseudoMatch',result,cont)
        return [cn,`${alias}(${result})`]
    }else if(/(^--lang-([a-z]+)(?=[-|_]))/.test(data)){
        const mch=data.match(/(^--lang-([a-z0-9]+)(?=[-|_]))/);
        const cn=mch?.[1]?data.replace(mch[1],''):'';
        // const alias=mch?.[1]?prefix[mch[1].replace(/-$/,'')]:'';
        const cont=mch?.[2];
        return [cn,`:lang(${cont})`]
    }
    else{
        const alias = data.match(pseudoMatch);
        if (alias) {
            if (prefix.hasOwnProperty(alias[0])) {
               
            return [data.replace(alias[0], ''), prefix[alias[0]]];
            }
        }

        // return [data, ''];
        return null;
    }
}

  */