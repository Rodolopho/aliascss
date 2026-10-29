// import pseudoSelector from './selector.js'
import pseudoSelector from './pseudoSelectorNew.js';
import elementSelector from './element-selector.js';
import attribute from './attribute-selector.js';
import fallbackSelector from './fallback-selector.js';

// Each step returns [rest of the class name, selector piece] or nothing.
// elementSelector is called through process() (not test.test) so that
// _.(class-name) is recognised: its raw regex can't see past the "(".
type Step = (name: string) => [string, string] | null | undefined;

const steps: Step[] = [
    name => pseudoSelector(name) as [string, string] | null,
    name => elementSelector.process(name),
    name => (attribute.test.test(name) ? attribute.process(name) : null),
    name => (fallbackSelector.test.test(name) ? fallbackSelector.process(name) : null),
];

// A bare :not / :has / :is / :where (from forms like --not-[disabled]-…)
// takes the next selector piece as its argument.
const OPEN_FN = /:(not|where|has|is)([)])?$/;

function append(result: string, selector: string): string {
    const m = result.match(OPEN_FN);
    if (!m) return result + selector;
    return m[2]
        ? result.replace(/\)$/, '') + `(${selector}))`
        : result + `(${selector})`;
}

export default function extractPrefix(className: string): [string, string] {
    let workingClassName = className;
    let result = '';

    while (true) {
        let progressed = false;
        for (const step of steps) {
            const matched = step(workingClassName);
            if (!matched) continue;
            const [rest, selector] = matched;
            if (rest === workingClassName) continue;   // no progress: avoid an infinite loop
            result = append(result, selector);
            workingClassName = rest;
            progressed = true;
            break;                                     // restart from the first step, as before
        }
        if (!progressed) break;
    }

    return [result, workingClassName];
}
/*
// import pseudoSelector from './selector.js'
import pseudoSelector from './pseudoSelectorNew.js'
import elementSelector from './element-selector.js'
import attribute from './attribute-selector.js';
import fallbackSelector from './fallback-selector.js';

    export default function extractPrefix(className:string){
        let workingClassName=className;
        let result='';
        let match=false;
        do {
            const matched=pseudoSelector(workingClassName);
            if(matched){
                workingClassName=matched[0];
                if(result.match(/:(not|where|has|is)[)]?$/)){
                    const m=result.match(/:(not|where|has|is)([)])?$/);
                    if(m?.[2]){
                       result=result.replace(/\)$/,'')+ `(${matched[1]}))`;
                    }else{
                        result +=`(${matched[1]})`
                    }
                    
                }else{
                    result +=matched[1]
                }
                
                match=true;

            }else if(elementSelector.test.test(workingClassName)){
                const [replacedClassName, selector]=elementSelector.process(workingClassName);
                if(result.match(/:(not|where|has|is)[)]?$/)){
                    const m=result.match(/:(not|where|has|is)([)])?$/);
                    if(m?.[2]){
                       result=result.replace(/\)$/,'')+ `(${selector}))`;
                    }else{
                        result +=`(${selector})`
                    }
                    
                }else{
                    result +=selector
                }
                workingClassName=replacedClassName;
                match=true;
            }else if(attribute.test.test(workingClassName)){
                const [replacedClassName, selector]=attribute.process(workingClassName);
                if(result.match(/:(not|where|has|is)[)]?$/)){
                    const m=result.match(/:(not|where|has|is)([)])?$/);
                    if(m?.[2]){
                       result=result.replace(/\)$/,'')+ `(${selector}))`;
                    }else{
                        result +=`(${selector})`
                    }
                }else{
                    result +=selector
                }
                workingClassName=replacedClassName;
                match=true;
            }else if(fallbackSelector.test.test(workingClassName)){
                // console.log('=-=-=-=-=-=--=',workingClassName);
                const [replacedClassName, selector]=fallbackSelector.process(workingClassName);
                if(result.match(/:(not|where|has|is)[)]?$/)){
                    const m=result.match(/:(not|where|has|is)([)])?$/);
                    if(m?.[2]){
                       result=result.replace(/\)$/,'')+ `(${selector}))`;
                    }else{
                        result +=`(${selector})`
                    }
                }else{
                    result +=selector
                }
                workingClassName=replacedClassName;
                match=true;
            }else{
                match=false;
            }
            
        } while (match);

        return [result, workingClassName]

       
}
*/
