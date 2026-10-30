import shadow from './shadow.js';

type Custom = { [key: string]: { [key: string]: string } };

export default function filter(valuePortion: string, custom: Custom) {
  let compileValue='';
  // second word must start with a letter (hue-rotate, drop-shadow): with [\w]+ "ds-0-4px…" read "ds-0" as the name
  const matchRegEx=/^[-]?([a-zA-Z]+([-][a-zA-Z]+)?)(?=[-])/;
  valuePortion.split(/__/).forEach((each)=>{
    // check for raw-css funcion
    if(each.match(/[(]/)){
      compileValue+=each.replace(/^-/,'')+" ";
      return;
    }


      let [fn,value]=['',''];
      // css-var
      if(each.match(/--[a-zA-Z]/)){
        const [functionPortion,functionValuePortion]:[string,string]=[each.split(/--/)[0]?.replace(/^-/,''),each.split(/--/)[1]];
      
        if(funcAlias.hasOwnProperty(functionPortion)){
           // b--x -> blur(var(--x)), not b(var(--x));  b--x:4px -> blur(var(--x,4px))
           const [name, fallback] = functionValuePortion.split(':');
           const fb = fallback !== undefined ? ',' + number(fallback) : '';
           compileValue+=`${funcAlias[functionPortion]}(var(--${name}${fb})) `
           return
        }
      }

      const extractFnV = each.match(matchRegEx);

      if(extractFnV){
        if(funcAlias.hasOwnProperty(extractFnV[1])){
          fn=funcAlias[extractFnV[1]];
        }

        if(fn==='drop-shadow'){
          value=shadow(each.replace(matchRegEx,''),custom) 
          value=value?value:''
        }else{
          value=number(each.replace(matchRegEx,''));
        }
      }

      // unknown function or no value: leave it out instead of writing "(4px)" or "()"
      if (!fn || !value) return;
      compileValue+= `${fn}(${value}) `;




  })

  return compileValue.replace(/[\s]$/, '');
}

// -1d5 -> 1.5, -50p -> 50%, --90deg -> -90deg (every decimal, not just the first)
function number(v: string) {
  return v.replace(/-(-)?/g,'$1').replace(/p$/, '%').replace(/(?<=[0-9])[d](?=[0-9])/g, '.');
}

const funcAlias: { [key: string]: string } = {
  b: 'blur',
  blur: 'blur',
  br: 'brightness',
  brightness: 'brightness',
  'drop-shadow': 'drop-shadow',
  ds: 'drop-shadow',
  c: 'contrast',
  contrast: 'contrast',
  g: 'grayscale',
  grayscale: 'grayscale',
  hr: 'hue-rotate',
  'hue-rotate': 'hue-rotate',
  i: 'invert',
  invert: 'invert',
  o: 'opacity',
  opacity: 'opacity',
  saturate: 'saturate',
  s: 'saturate',
  se: 'sepia',
  sepia: 'sepia',
};
/*
import shadow from './shadow.js';

type Custom = { [key: string]: { [key: string]: string } };

export default function filter(valuePortion: string, custom: Custom) {
  let compileValue='';
  const matchRegEx=/^[-]?([a-zA-Z]+([-][\w]+)?)(?=[-])/;
  valuePortion.split(/__/).forEach((each)=>{
    // check for raw-css funcion
    if(each.match(/[(]/)){
      compileValue+=each.replace(/^-/,'')+" ";
      return;
    }


      let [fn,value]=['',''];
      // css-var
      if(each.match(/--[a-zA-Z]/)){
        const [functionPortion,functionValuePortion]:[string,string]=[each.split(/--/)[0]?.replace(/^-/,''),each.split(/--/)[1]];
      
        if(funcAlias.hasOwnProperty(functionPortion)){

           compileValue+=`${functionPortion}(var(--${functionValuePortion})) `
           return
        }
      }

      const extractFnV = each.match(matchRegEx);

      if(extractFnV){
        if(funcAlias.hasOwnProperty(extractFnV[1])){
          fn=funcAlias[extractFnV[1]];
        }

        if(fn==='drop-shadow'){
          value=shadow(each.replace(matchRegEx,''),custom) 
          value=value?value:''
        }else{
          value=each.replace(matchRegEx,'').replace(/-(-)?/g,'$1').replace(/p$/, '%').replace(/(?<=[0-9])[d](?=[0-9])/, '.');
        }
      }

      compileValue+= `${fn}(${value}) `;




  })

  return compileValue.replace(/[\s]$/, '');
}

const funcAlias: { [key: string]: string } = {
  b: 'blur',
  blur: 'blur',
  br: 'brightness',
  brightness: 'brightness',
  'drop-shadow': 'drop-shadow',
  ds: 'drop-shadow',
  c: 'contrast',
  contrast: 'contrast',
  g: 'grayscale',
  grayscale: 'grayscale',
  hr: 'hue-rotate',
  'hue-rotate': 'hue-rotate',
  i: 'invert',
  invert: 'invert',
  o: 'opacity',
  opacity: 'opacity',
  saturate: 'saturate',
  s: 'saturate',
  se: 'sepia',
  sepia: 'sepia',
};
*/