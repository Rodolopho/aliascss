// custom.color will be provided {primary:'#2d3f3e....}
//
// Alpha is read once here and applied once at the end, so every form supports it:
// names, hex, tokens, variables, 255000000/0.5, rgb-255-0-0/0.5, rgb(1,2,3)/0.5, p3-1-0-0/0.5.
// (Before, the number/function/p3 forms parsed the alpha and then dropped it.)
export default function color(color: string, custom: { [key: string]: { [key: string]: string } }): string | undefined {
  let alpha: string | null = null;

  // /0.5  /.5  /0.125  /0  /1  /0d5     and percentages  /50%  /50p
  const match = color.match(/\/(0?\.[0-9]+|0d[0-9]+|0|1(?:\.0+)?)$/);
  const matchPercentage = color.match(/\/(100|[1-9]?[0-9])(%|p)$/);
  if (match) {
    alpha = match[1].replace('d', '.');
    color = color.replace(match[0], '');
  } else if (matchPercentage) {
    alpha = matchPercentage[1] + '%';
    color = color.replace(matchPercentage[0], '');
  }

  const base = baseColor(color, custom);
  if (base === undefined || alpha === null) return base;
  return `oklch(from ${base} l c h/${alpha} )`;
}

function baseColor(color: string, custom: { [key: string]: { [key: string]: string } }): string | undefined {

  // ----check for css variables

  if(color.match(/^--[a-zA-Z]/)){
    // --brand:red  ->  var(--brand,red)
    const fb = color.match(/^(--[\w-]+):(.+)$/);
    if (fb) {
      const fallback = baseColor(fb[2], custom);
      return `var(${fb[1]},${fallback !== undefined ? fallback : fb[2]})`;
    }
    return `var(${color})`
  } 

  // remove - before the color
    color = color.replace(/^[-]/, '');

     // check if is a raw function 
  if(color.match(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)[(]/)){
    return color.replace(/--([\w][\w-]*)/g,'var(--$1)').replace(/_/g, ' ');
  }
    

  // custom-color  
  if (custom.hasOwnProperty('colors') && typeof custom.colors === 'object') {
    
    if (custom.colors.hasOwnProperty(color)){
        return custom.colors[color];
    } 

    // custom-color try replacing - 

    if (custom.colors.hasOwnProperty(color.replace(/-/g,''))){

      return custom.colors[color.replace(/-/g,'')];

    } 
  }
 
  // hexadecimal =+ alpha 00-ff
  if (/^[#]?([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
    return `#${color.replace("#",'')}`;
    // Name
  } else if (/^[a-zA-Z]+$/.test(color)) {

    return color;
    // rgb/a in number
  } else if (/^[0-9]{9}/.test(color)) {
    if (color.length === 9) return `rgb(${color.replace(/([\d]{3})([\d]{3})([\d]{3})/, '$1,$2,$3')})`;
    else
      return `rgba(${color
        .replace(/([\d]{3})([\d]{3})([\d]{3})([\d]+)/, '$1,$2,$3,$4')
        .replace('d', '.')
        .replace('p', '%')})`;
    
  } else if (/^([\d]{3})([\d]{1,3}p)([\d]{1,3}p)/.test(color)) {
    if (/^([\d]{3})([\d]{1,3}p)([\d]{1,3}p)$/.test(color))
      return 'hsl(' + color.replace(/^([\d]{1,3})([\d]{1,3}p)([\d]{1,3}p)/, '$1,$2,$3').replace(/p/g, '%') + ')';
    else
      return (
        'hsla(' +
        color
          .replace(/^([\d]{1,3})([\d]{1,3}p)([\d]{1,3}p)([\d]+)/, '$1,$2,$3,$4')
          .replace('d', '.')
          .replace(/p/g, '%') +
        ')'
      );
  } else if (/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)/.test(color)) {
    if (/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p$)/.test(color))
      return 'rgb(' + color.replace(/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)/, '$1,$2,$3').replace(/p/g, '%') + ')';
    else
      return (
        'rgba(' +
        color
          .replace(/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)([\d]+)/, '$1,$2,$3,$4')
          .replace('d', '.')
          .replace(/p/g, '%') +
        ')'
      );

    
  }else if(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)-/.test(color)){
    const match=color.match(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)-/);
    const colorFunc=match?match[1]:'';
    if(color.replace(colorFunc,'').match(/^--/)) return `${colorFunc}(var(${color.replace(colorFunc,'')}))`
    return replaceLast(`${colorFunc}(${color.replace(colorFunc,'').replace(/^-/,'').replace(/-/g,' ').replace(/([0-9])d([0-9])/g, '$1.$2')
          .replace(/p/g, '%')})`, 3," "," / ");


  }else if(/^p3-/.test(color)){
    if(color.replace(/p3/,'').match(/^--/)) return `color(display-p3 var(${color.replace(/p3/,'')}))`
    return replaceLast(`color(display-p3 ${color.replace(/p3/,'').replace(/^-/,'').replace(/-/g,' ').replace(/([0-9])d([0-9])/g, '$1.$2')
          .replace(/([0-9])p/g, '$1%')})`, 4," "," / ");
  } else {
    return;
  }
}

function replaceLast(str:string, occurs:number, target:string, replacement:string) {
  if(str.match(new RegExp(target,'g'))?.length===occurs){
    const lastIndex = str.lastIndexOf(target);
  if (lastIndex === -1) return str;
  return str.slice(0, lastIndex) + replacement + str.slice(lastIndex + target.length);
  }else{
    return str;
  }
}
/*
// custom.color will be provided {primary:'#2d3f3e....}
export default function color(color: string, custom: { [key: string]: { [key: string]: string } }): string | undefined {
  
 
  // check for alpha 
  let alpha=null;
   
  // const match=color.match(/\/([0][.][1-9][0-9]?$)/);
  const match=color.match(/\/(0\.[0-9][0-9]?|1(\.0+)?)$/);
  const matchPercentage=color.match(/\/(100%|[1-9]?[0-9]%)$/);
  if(match){
    alpha = match[1] ?? null;
    color = color.replace(match[0], '');
  }else if(matchPercentage){
    alpha = matchPercentage[1] ?? null;
    color = color.replace(matchPercentage[0], '');
  }

  // ----check for css variables

  if(color.match(/^--[a-zA-Z]/)){
        if(alpha!==null) return `oklch(from var(${color}) l c h/${alpha} )`

    return `var(${color})`
  } 

  // remove - before the color
    color = color.replace(/^[-]/, '');

     // check if is a raw function 
  if(color.match(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)[(]/)){
    return color.replace(/--([\w][\w-]*)/g,'var(--$1)');
  }
    

  // custom-color  
  if (custom.hasOwnProperty('colors') && typeof custom.colors === 'object') {
    
    if (custom.colors.hasOwnProperty(color)){
        if(alpha!==null) return `oklch(from ${custom.colors[color]} l c h/${alpha} )`
        return custom.colors[color];
    } 

    // custom-color try replacing - 

    if (custom.colors.hasOwnProperty(color.replace(/-/g,''))){
        if(alpha!==null) return `oklch(from ${custom.colors[color.replace(/-/g,'')]} l c h/${alpha} )`

      return custom.colors[color.replace(/-/g,'')];

    } 
  }
 
  // hexadecimal =+ alpha 00-ff
  if (/^[#]?[0-9a-fA-F]{3,8}$/.test(color)) {
        if(alpha!==null) return `oklch(from #${color.replace("#",'')} l c h/${alpha} )`  
    return `#${color.replace("#",'')}`;
    // Name
  } else if (/^[a-zA-Z]+$/.test(color)) {
      if(alpha!==null) return `oklch(from ${color} l c h/${alpha} )`

    return color;
    // rgb/a in number
  } else if (/^[0-9]{9}/.test(color)) {
    if (color.length === 9) return `rgb(${color.replace(/([\d]{3})([\d]{3})([\d]{3})/, '$1,$2,$3')})`;
    else
      return `rgba(${color
        .replace(/([\d]{3})([\d]{3})([\d]{3})([\d]+)/, '$1,$2,$3,$4')
        .replace('d', '.')
        .replace('p', '%')})`;
    
  } else if (/^([\d]{3})([\d]{1,3}p)([\d]{1,3}p)/.test(color)) {
    if (/^([\d]{3})([\d]{1,3}p)([\d]{1,3}p)$/.test(color))
      return 'hsl(' + color.replace(/^([\d]{1,3})([\d]{1,3}p)([\d]{1,3}p)/, '$1,$2,$3').replace(/p/g, '%') + ')';
    else
      return (
        'hsla(' +
        color
          .replace(/^([\d]{1,3})([\d]{1,3}p)([\d]{1,3}p)([\d]+)/, '$1,$2,$3,$4')
          .replace('d', '.')
          .replace(/p/g, '%') +
        ')'
      );
  } else if (/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)/.test(color)) {
    if (/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p$)/.test(color))
      return 'rgb(' + color.replace(/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)/, '$1,$2,$3').replace(/p/g, '%') + ')';
    else
      return (
        'rgba(' +
        color
          .replace(/^([\d]{1,3}p)([\d]{1,3}p)([\d]{1,3}p)([\d]+)/, '$1,$2,$3,$4')
          .replace('d', '.')
          .replace(/p/g, '%') +
        ')'
      );

    
  }else if(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)-/.test(color)){
    const match=color.match(/^(rgb|hsl|hsla|rgba|hwb|hwba|lab|oklab|lch|oklch)-/);
    const colorFunc=match?match[1]:'';
    if(color.replace(colorFunc,'').match(/^--/)) return `${colorFunc}(var(${color.replace(colorFunc,'')}))`
    return replaceLast(`${colorFunc}(${color.replace(colorFunc,'').replace(/^-/,'').replace(/-/g,' ').replace(/([0-9])d([0-9])/g, '$1.$2')
          .replace(/p/g, '%')})`, 3," "," / ");


  }else if(/^p3-/.test(color)){
    if(color.replace(/p3/,'').match(/^--/)) return `color(display-p3 var(${color.replace(/p3/,'')})`
    return replaceLast(`color(display-p3 ${color.replace(/p3/,'').replace(/^-/,'').replace(/-/g,' ').replace('d', '.')
          .replace(/([0-9])p/g, '$1%')})`, 4," "," / ");
  } else {
    return;
  }
}

function replaceLast(str:string, occurs:number, target:string, replacement:string) {
  if(str.match(new RegExp(target,'g'))?.length===occurs){
    const lastIndex = str.lastIndexOf(target);
  if (lastIndex === -1) return str;
  return str.slice(0, lastIndex) + replacement + str.slice(lastIndex + target.length);
  }else{
    return str;
  }
}
  */