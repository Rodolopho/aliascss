import timingFunction from './timingFunction.js';

export default function transition(data: string) {

  // a lone duration: 200ms, 0.3s, 0d3s
  if(data.match(/^-?\d*[.d]?\d+(ms|s)$/)) return data.replace(/^-/,'').replace(/(\d)d(\d)/,'$1.$2');
  let holder = '';

  data
    .replace(/^-/, '')
    .split(/__/)
    .forEach((e) => {
      // a whole layer can be a variable: opacity-200ms__--x
      if (/^--[a-zA-Z]/.test(e)) {
        holder += 'var(' + e + '),';
        return;
      }
      let cssVar='';
      if(e.match(/--[a-zA-Z]/)){
        cssVar='--'+e.split(/--(?=[a-zA-Z])/)[1];
        e=e.replace(cssVar,'');
      }
      // property, duration, then everything else (easing, delay, allow-discrete)
      const m = e.match(/^([a-z-]+)([0-9]+[d.]?[0-9]*m?s)(.*)$/);

      if (!m){
        if(cssVar) holder += 'var('+cssVar+'),';
        return
      }
      let rest = m[3];

      // delay: a time at the end -> opacity-200ms-ease-100ms
      let delay = '';
      const dm = rest.match(/-(-?[0-9]+(?:[d.][0-9]+)?m?s)$/);
      if (dm) {
        delay = dm[1].replace(/(\d)d(\d)/, '$1.$2');
        rest = rest.slice(0, dm.index);
      }

      // transition-behavior
      let discrete = '';
      if (/-allow-discrete$/.test(rest)) {
        discrete = 'allow-discrete';
        rest = rest.replace(/-allow-discrete$/, '');
      }

      // easing: keywords, cb-…, steps-… (same rules as transition-timing-function)
      const tf = rest.replace(/^-/, '');
      const easing = tf ? (func[tf] || timingFunction(tf, {}) || '') : '';

      holder += [m[1].replace(/-$/, ''), m[2].replace(/d/, '.'), easing, delay, discrete].filter(Boolean).join(' ') + ',';
      if(cssVar) holder+=' var('+cssVar+')';
    });

  return  holder.replace(/[,]$/, '');
}
const func: { [key: string]: string } = {
  e: 'ease',
  ease: 'ease',
  linear: 'linear',
  l: 'linear',
  ei: 'ease-in',
  'ease-in': 'ease-in',
  eo: 'ease-out',
  'ease-out': 'ease-out',
  eio: 'ease-in-out',
  'ease-in-out': 'ease-in-out',
  ss: 'step-start',
  'step-start': 'step-start',
  se: 'step-end',
  'step-end': 'step-end',
};
/*
export default function transition(data: string) {

  if(data.match(/^-?\d*\.?\d+(ms|s)$/)) return data.replace(/^-/,'');
  let holder = '';

  data
    .replace(/^-/, '')
    .split(/__/)
    .forEach((e) => {
      let cssVar='';
      if(e.match(/--/)){
        cssVar='--'+e.split(/--/)[1];
        e=e.replace(cssVar,'');
      }
      const m = e.match(/^([a-z-]+)([0-9]+[d|/.]?[0-9]*[m]?[s])([\w-_]*)/);
      
      if (!m){
        if(cssVar) return e+" var("+cssVar+")";
        return
      }
      const tf = m[3].replace(/^-/, '');
      if (tf && func[tf]) {
        holder += m[1].replace(/-$/, '') + ' ' + m[2].replace(/d/, '.') + ' ' + func[tf] + ',';
      } else {
        holder += m[1].replace(/-$/, '') + ' ' + m[2].replace(/d/, '.') + ',';
      }
      if(cssVar) holder+=' var('+cssVar+')';
    });

  return  holder.replace(/[,]$/, '');
}
const func: { [key: string]: string } = {
  e: 'ease',
  ease: 'ease',
  linear: 'linear',
  l: 'linear',
  ei: 'ease-in',
  'ease-in': 'ease-in',
  eo: 'ease-out',
  'ease-out': 'ease-out',
  eio: 'ease-in-out',
  'ease-in-out': 'ease-in-out',
  ss: 'step-start',
  'step-start': 'step-start',
  se: 'step-end',
  'step-end': 'step-end',
};
*/
