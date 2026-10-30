export default function timingFunction(data: string, custom: { [key: string]: { [key: string]: string } }) {
  data = data.replace(/^[-_]/, '');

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

        let result:string='';
        // any number of decimals: 0d16, 0d175, 1d56 (before: one digit only, so most real curves failed)
        const test1=/(cubic-bezier|cb)(([-_][-]?[0-9]+(?:[d.][0-9]+)?){4})/;
        // the position is optional: steps-4 -> steps(4)
        const test2=/(steps|s)[-_]([0-9]+)(?:[-_]((jump)?[-]?(start|end|none|both)))?/;
        data.split('__').forEach((e)=>{
            // raw functions pass through: cubic-bezier()/cb(), steps(), linear() ("_" is a space)
            if(/^(cubic-bezier|cb|steps|linear)\(.*\)$/.test(e)){
                result=result+ e.replace('cb(','cubic-bezier(').replace(/_/g,' ') + ", ";

            }else if(test1.test(e)){
                result= result+ e.replace(test1,(e,f,g)=>'cubic-bezier'+"("+g.replace(/_/g,'-').replace(/-/,"").replace(/--/g,'-Minus').replace(/-/g,", ").replace(/d/g,".").replace(/Minus/g,'-')+")") +", ";
            }else if(test2.test(e)){
                result=result+e.replace(test2,(e,f,g,h)=>{
                    if(!h) return "steps("+g+")";
                    // jump-* keywords need the dash: jumpstart / none / both -> jump-start / jump-none / jump-both
                    const pos=h.replace(/^jump-?/,'');
                    const kw=/^(none|both)$/.test(pos)||/^jump/.test(h)?'jump-'+pos:pos;
                    return "steps"+"("+g+", " + kw+")";
                })+", ";      
            }else if(/^(e|ease|l|linear|ei|ease-in|eo|ease-out|eio|ease-in-out|ss|step-start|se|step-end)$/.test(e)){
                result=result+func[e]+", ";
            }
        })
        if(result.trim()) return result.trim().replace(/[,]$/,'');

    }
/*
export default function timingFunction(data: string, custom: { [key: string]: { [key: string]: string } }) {
  data = data.replace(/^[-_]/, '');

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

        let result:string='';
        const test1=/(cubic-bezier|cb)(([-_][-]?[0-9][d.]?[0-9]?){4})/;
        const test2=/(steps|s)[-_]([0-9]+)[-]((jump)?[-]?(start|end|none|both))/;
        data.split('__').forEach((e)=>{
            if(/\b(cubic-bezier|cb)\((-?\d*\.?\d+),(-?\d*\.?\d+),(-?\d*\.?\d+),(-?\d*\.?\d+)\)/.test(e)){
                result=result+ e.replace('cb(','cubic-bezier(') + ", ";

            }else if(test1.test(e)){
                result= result+ e.replace(test1,(e,f,g)=>'cubic-bezier'+"("+g.replace(/-/,"").replace(/--/g,'-Minus').replace(/-/g,", ").replace(/d/g,".").replace(/Minus/g,'-')+")") +", ";
            }else if(test2.test(e)){
                result=result+e.replace(test2,(e,f,g,h)=>"steps"+"("+g+", " + h+")")+", ";      
            }else if(/^(e|ease|l|linear|ei|ease-in|eo|ease-out|eio|ease-in-out|ss|step-start|se|step-end)$/.test(e)){
                result=result+func[e]+", ";
            }
        })
        if(result.trim()) return result.trim().replace(/[,]$/,'');

    }

*/
