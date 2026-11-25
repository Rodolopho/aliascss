
// splitByCommaOutsideParens("(someValue,(nested,value),someValue)");

// Output: ["someValue", "(nested,value)", "someValue"]

export function splitByCommaOutsideParens(str:string) {
    const result = [];
    let current = '';
    let depth = 0;
  
    // for (let i = 0; i < str.length; i++) {
    //   const char = str[i];
  
    //   if (char === '(') {
    //     depth++;
    //     current += char;
    //   } else if (char === ')') {
    //     depth = Math.max(0, depth - 1);
    //     current += char;
    //   } else if (char === ',' && depth === 0) {
    //     result.push(current.trim());
    //     current = '';
    //   } else {
    //     current += char;
    //   }
    // }
    for (const char of str) {
      if (char === '(') {
        depth++;
        current += char;
      } else if (char === ')') {
        depth = Math.max(0, depth - 1);
        current += char;
      } else if (char === ',' && depth === 0) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
  
    if (current.length > 0) {
      result.push(current.trim());
    }
  
    return result;
  }

  // -----------------------------
  

  // "--primary-color"=> "var(--primary-color)"
  // "--primary-color:ff0000"=>"var(--primary-color, #ff0000)" 
  // "--gap:calc(1rem+var(--spacing))"=>"var(--gap, calc(1rem + var(--spacing)))"
  export function cssVarWithDefault(valuePortion:string,compiler?:(a:string, b:{ [key: string]: { [key: string]: string}})=>any,custom={}){
      if(/^--[a-zA-Z]/.test(valuePortion)){
                if(valuePortion.includes(':')){
                    const value=valuePortion.slice(valuePortion.indexOf(':')).replace(':','');
                    const cssVar=valuePortion.replace(value,'').replace(':','');
                    if(/^calc\(/.test(value)){
                        return "var("+cssVar + ','+ value.replace(/([-+/*])([\d]|var\(|calc\()/g,' $1 $2')+ ')';
                    }
                    if(compiler){
                        const val=compiler(value, custom); 
                        return `var(${cssVar}, ${val?val:value})`
                     }else{
                      return `var(${cssVar}, ${value.replace(/([\d])p$/g,'$1%')})`
                     }
                } 
                return  `var(${valuePortion})`
            }
  }

  // ----------------------

// console.log(stringToArray("(apple, banana , cherry)"));
// Output: ["apple", "banana", "cherry"]
  export function stringToArray(str:string) {
  return str
    .trim()
    .slice(1, -1)  // Remove outer parentheses
    .split(',')
    .map(item => item.trim());  // Split by comma and trim whitespace
}

// ---------------------------

// console.log(objectToCSS({'margin': '10px', 'padding': '5px'}));
// Output: "{margin:10px; padding:5px}"
export function objectToCSS(obj:{[key:string]:string}, prefix:string='') {
  return prefix+'{' + 
    Object.entries(obj)
      .map(([key, value]) => 
        `${key}:${value}`
      )
      .join('; ') + 
    '}';
}

// ----------------------------

// console.log(stylesToCSS({'padding': '20px', 'background': 'blue'}, 'body'));
// Output: "body{padding:20px} body{background:blue}"
export function stylesToCSS(stylesObj:{[key:string]:string}, selector:string) {
  const cssRules = Object.entries(stylesObj)
    .map(([property, value]) => 
      `${selector}{${property}:${value}}`
    )
    .join(' ');
  
  return cssRules;
}

// Find the group: the trailing "]" and the "[" that really opens it.
// Brackets inside (...) are ignored.
export function matchTrailingGroup(s: string): { prefix: string; body: string } | null {
    if (!s.endsWith(']')) return null;
    let sq = 0;
    let par = 0;
    for (let i = s.length - 1; i >= 0; i--) {
        const c = s[i];
        if (c === ')') par++;
        else if (c === '(') par--;
        else if (par === 0) {
            if (c === ']') sq++;
            else if (c === '[' && --sq === 0) return { prefix: s.slice(0, i), body: s.slice(i + 1, -1) };
        }
    }
    return null;
}

// Split on commas that are outside both (...) and [...]
export function splitTopLevel(str: string): string[] {
    const out: string[] = [];
    let sq = 0; let par = 0; let cur = '';
    for (const c of str) {
        if (c === '(') par++; else if (c === ')') par--;
        else if (c === '[') sq++; else if (c === ']') sq--;
        if (c === ',' && !sq && !par) { out.push(cur); cur = ''; } else cur += c;
    }
    if (cur) out.push(cur);
    return out;
}

// Join prefix + item. A combinator item (starts with "_") is attached directly.

export const joinGroupItem = (prefix: string, item: string): string => {
    if (prefix && item.startsWith('_')) return prefix + item;
    if (/^-[a-z]/i.test(item)) return prefix + item;   // -webkit-…, -moz-…: the item's own dash is the joiner
    return (prefix + '-').replace(/--$/, '-') + item.replace(/^--/, '-');
};

// Parse one keyframes step written as @<stops><styles>:
//   stops:  25 | 25% | 12.5 | [0,25,50] | [0,50%]
//   styles: [class,class]   a group (commas inside ( ) are kept)
//           class           a single class, taken as written
//   An optional "-" separates the stops from the styles: @25dn = @25-dn, @25[o-0] = @25-[o-0].
//   "--" right after the stops starts a CSS variable: @25--x-angle:90deg.
export function parseKeyframeStep(step: string): { at: string; classes: string[] } | null {
  const m = step.match(/^@(\[[\d.,%]+\]|[\d.]+%?)(.+)$/);
  if (!m) return null;

  const stops = m[1].replace(/[\[\]%]/g, '').split(',');
  if (!stops.every((s) => /^\d+(\.\d+)?$/.test(s))) return null;

  let body = m[2];
  if (body.startsWith('-') && !body.startsWith('--')) body = body.slice(1); // optional separator
  if (!body || (/^[\d.%-]/.test(body) && !body.startsWith('--'))) return null;

  const classes = body.startsWith('[') && body.endsWith(']')
    ? splitByCommaOutsideParens(body.slice(1, -1))
    : [body];
  return classes.length ? { at: stops.map((s) => s + '%').join(','), classes } : null;
}        