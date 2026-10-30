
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
export const joinGroupItem = (prefix: string, item: string) =>
    prefix && item.startsWith('_')
        ? prefix + item
        : (prefix + '-').replace(/--$/, '-') + item.replace(/^--/, '-');