// ---------------------------------------------------------------------------
// Element / combinator prefix:  _li-…  __a-…  ___p-…  ____p-…  _.card-…  _all-…
// New: a class name with "-" goes in parentheses:  _.(card-title)-c-red
//      → " .card-title"   (also compound: _.(card.is-active)-o-1 → " .card.is-active")
// ---------------------------------------------------------------------------

// Placeholders for .(…) groups: never contain "-", "_" or letters the rules below touch
const OPEN = '\u0001';
const CLOSE = '\u0002';

// Replace each ".(…)" with ".␁N␂" so the selector regex doesn't stop at its "-".
// Uses balanced parentheses, so nested (…) inside the group is kept intact.
function maskParenClasses(str: string, saved: string[]): string | null {
    let out = '';
    for (let i = 0; i < str.length; i++) {
        if (str[i] === '.' && str[i + 1] === '(') {
            let depth = 0;
            let j = i + 1;
            for (; j < str.length; j++) {
                if (str[j] === '(') depth++;
                else if (str[j] === ')' && --depth === 0) break;
            }
            if (j >= str.length) return null;                 // unbalanced: invalid class
            const inner = str.slice(i + 2, j);
            if (!/^[A-Za-z_][\w.-]*$/.test(inner)) return null; // only class names, optionally chained with "."
            saved.push(inner);
            out += '.' + OPEN + (saved.length - 1) + CLOSE;
            i = j;
        } else {
            out += str[i];
        }
    }
    return out;
}

const restore = (str: string, saved: string[]) =>
    str.replace(new RegExp(OPEN + '(\\d+)' + CLOSE, 'g'), (_m, n) => saved[Number(n)]);

const element: {
    [key: string]: any,
    process: (...args: any[]) => any
} = {
    test: new RegExp('^_[_]?[A-Za-z0-9_.,' + OPEN + CLOSE + ']+(?=[@_[-])'),

    process(className: string) {
        const saved: string[] = [];
        const masked = maskParenClasses(className, saved);
        if (masked === null) return undefined;

        const match = masked.match(this.test);
        if (!match) return undefined;

        const alias = match[0];
        const result = alias
            // keywords only as whole segments: _child_ _next_ _siblings_ (never inside a class name)
            .replace(/(^|_)next(?=_)/g, '$1 + ')
            .replace(/(^|_)child(?=_)/g, '$1 > ')
            .replace(/(^|_)siblings(?=_)/g, '$1 ~ ')
            .replace(/____/g, ' ~ ')
            .replace(/___/g, ' + ')
            .replace(/__/g, ' > ')
            .replace(/_/g, ' ')
            .replace(/(^|\s)all(?=\s|$)/g, '$1* ')
            .replace(/[\s]+/g, ' ').trim();

        const rest = masked.replace(alias, (/[^_][_]$/.test(alias) ? '_' : ''));
        return [restore(rest, saved), ' ' + restore(result, saved)];
    }
};

export default element;
/*
const  element :{
    [key:string]:any,
    process: (...args: any[]) => any
}
    =  {
    test:/^_[_]?[A-Za-z0-9_\.,]+(?=[@_[-])/,
    process(className :string){
        const match=className.match(this.test);
        if(match){
            const alias = match[0];
            if(match)
            if (alias) {
                const result = alias
                    .replace('next',' + ')
                    .replace('child',' > ')
                    .replace('siblings',' ~')
                    .replace(/____/g, ' ~ ')
                    .replace(/___/g, ' + ')
                    .replace(/__/g, ' > ')
                    .replace(/_/g, ' ')
                    .replace(/[\s]all/, ' * ')
                    //.replace(/[\s](dot)/g, (e, a) => { return ' .' + a.toLowerCase();})
                    // .replace(/[\s]([A-Z])/g, (e, a) => { return ' .' + a.toLowerCase();})
                    .replace(/[\s]+/g," ").trim();
                    

                return [className.replace(alias, (/[^_][_]$/.test(alias)?'_':'')), ' ' + result];
            }
        }     
    }      
}
export default element;
*/
