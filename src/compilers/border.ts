import color from './color.js';
export default function border(data: string, custom: { [key: string]: { [key: string]: string } }) {

    // A style must be a whole segment ("-s-", "-solid", "-r" at the end). The old lookahead
    // (?=[\w-]|$) let "s"/"r"/"o"/"i"/"g"/"h"/"n" match the start of a colour:
    // b-1px-red -> "1px ridge ed", b-1px-slateTheme7 -> "1px solid" (colour lost).
    const styleRegex=/-(none|n|hidden|h|dotted|dt|dashed|ds|solid|s|double|db|groove|g|ridge|r|inset|i|outset|o)(?=[-_]|$)/;
    const widthRegex=/[-]?([0-9]+[d/.]?[0-9]*(px|em|fr|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|p))/;
    let [s,l,c]:[string,string,string|undefined]=['','',''];

    // Style
    if(styleRegex.test(data)){
        const m=data.match(styleRegex);
        s=m?style[m[1]]:'';
        data=m?data.replace(m[0],''):data;
    }

    // width
    if(/-(thick|medium|thin)(?=[-_]|$)/.test(data)){
        const m=data.match(/-(thick|medium|thin)(?=[-_]|$)/);
        l=m?m[1]:'';
         data=m?data.replace(m[0],''):data;

    }else if(widthRegex.test(data)){
        const m=data.match(widthRegex);
        l=m?m[1].replace(/p[\s]?$/,'%').replace(/(\d)d(\d)/,'$1.$2'):'';
        data=m?data.replace(m[0],''):data;
    }


    if(data){
        // CSS variable with a fallback colour: --x-border-color:slateTheme6
        const v = data.match(/^-?(--[\w-]+):(.+)$/);
        if (v) {
            const fallback = color(v[2], custom);
            c = `var(${v[1]},${fallback ? fallback : v[2]})`;
        } else {
            c=color(data,custom);
        }
    }

    return `${l?l:''} ${s?s:''} ${c?c:''}`.trim();


}
const style: { [key: string]: string } = {
  n: 'none',
  none: 'none',
  s: 'solid',
  solid: 'solid',
  r: 'ridge',
  ridge: 'ridge',
  o: 'outset',
  outset: 'outset',
  i: 'inset',
  inset: 'inset',
  h: 'hidden',
  hidden: 'hidden',
  g: 'groove',
  groove: 'groove',
  db: 'double',
  double: 'double',
  dotted: 'dotted',
  dt: 'dotted',
  ds: 'dashed',
  dashed: 'dashed',
};
/*
import color from './color.js';
export default function border(data: string, custom: { [key: string]: { [key: string]: string } }) {

    //  let result='';
   
    const styleRegex=/-(none|n|hidden|h|dotted|dt|dashed|ds|solid|s|double|db|groove|g|ridge|r|inset|i|outset|o)(?=[\w-]|$)/;
    const widthRegex=/[-]?([0-9]+[d/.]?[0-9]*(px|em|fr|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|p))/;
    let [s,l,c]:[string,string,string|undefined]=['','',''];

    // [...data.split('__')].forEach((each)=>{
    //           // Style
    // if(styleRegex.test(data)){
    //     const m=data.match(styleRegex);
    //     s=m?style[m[1]]:'';
    //     data=m?data.replace(m[0],''):data;
    // }
   
    // // width
    // if(/-(thick|medium|thin)/.test(data)){
    //     const m=data.match(/-(thick|medium|thin)/);
    //     l=m?m[1]:'';
    //      data=m?data.replace(m[0],''):data;

    // }else if(widthRegex.test(data)){
    //     const m=data.match(widthRegex);
    //     l=m?m[1].replace(/p[\s]?$/,'%').replace(/(\d)d(\d)/,'$1.$2'):'';
    //     data=m?data.replace(m[0],''):data;
    // }


    // if(data){
    //     c=color(data,custom);
    // }

    // result= result+`${l?l:''} ${s?s:''} ${c?c:''}`.trim()+

    // })
    
   
    // Style
    if(styleRegex.test(data)){
        const m=data.match(styleRegex);
        s=m?style[m[1]]:'';
        data=m?data.replace(m[0],''):data;
    }
   
    // width
    if(/-(thick|medium|thin)/.test(data)){
        const m=data.match(/-(thick|medium|thin)/);
        l=m?m[1]:'';
         data=m?data.replace(m[0],''):data;

    }else if(widthRegex.test(data)){
        const m=data.match(widthRegex);
        l=m?m[1].replace(/p[\s]?$/,'%').replace(/(\d)d(\d)/,'$1.$2'):'';
        data=m?data.replace(m[0],''):data;
    }


    if(data){
        c=color(data,custom);
    }

    return `${l?l:''} ${s?s:''} ${c?c:''}`.trim();


}
const style: { [key: string]: string } = {
  n: 'none',
  none: 'none',
  s: 'solid',
  solid: 'solid',
  r: 'ridge',
  ridge: 'ridge',
  o: 'outset',
  outset: 'outset',
  i: 'inset',
  inset: 'inset',
  h: 'hidden',
  hidden: 'hidden',
  g: 'groove',
  groove: 'groove',
  db: 'double',
  double: 'double',
  dotted: 'dotted',
  dt: 'dotted',
  ds: 'dashed',
  dashed: 'dashed',
};
*/