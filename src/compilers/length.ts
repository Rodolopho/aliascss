const POSITION_KEYWORDS = /-(?=(?:top|bottom|left|right|center)(?:-|$))|(?<=(?:^|-)(?:top|bottom|left|right|center))-/g;

// value = value.replace(/^-/, '').replace(POSITION_KEYWORDS, ' ');
export default function length(data:string){
    if(data.match(/^-clamp\(/)){
        // Note: [,+-/*] is a RANGE from "+" to "/" (it includes "," "-" "." "/"), so every
        // decimal became "1 . 5rem" and a negative "-1rem" became " - 1rem".
        const vars: string[] = [];
        const v = data.replace(/^-/,'')
            .replace(/var\(--[\w-]+(?:,[^()]*)?\)/g, (m) => { vars.push(m); return '\u0000' + (vars.length - 1) + '\u0000'; }) // keep --var-names intact
            .replace(/(\d)d(\d)/g,'$1.$2')                         // 1d5rem -> 1.5rem
            .replace(/(\d)p(?=[,)\s+*/-]|$)/g,'$1%')               // 50p -> 50%
            .replace(/\s*,\s*/g,' , ')                              // "a , b", as before
            .replace(/\s*([+*/])\s*/g,' $1 ')                       // operators get spaces
            .replace(/([\w%)\u0000])\s*-\s*(?=[\w.(\u0000])/g,'$1 - ');   // "-" is subtraction only after a value
        return v.replace(/\u0000(\d+)\u0000/g, (_m, i) => vars[Number(i)]);
    }else{
    // "." between digits works exactly like "d" (12.5rem = 12d5rem)
    return data.replace(POSITION_KEYWORDS, ' ').replace(/^-(?=[a-zA-Z])/, '').replace(/(\d)\.(\d)/g,'$1d$2').replace(/[-]?fit-content-([-]?\w+)/g,' fit-content( $1 )')
    .replace(/[-]([-]?[0-9])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/-auto/g,' auto')
    .replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/([\d])p(?=[,)])/g,"$1%").replace(/-(f|m)/g,'$1')   // 100p inside min()/max()
    }
}
export const lenByNumPer=(value:string)=>value.replace(POSITION_KEYWORDS, ' ').replace(/^-(?=[a-zA-Z])/, '').replace(/[-]([-]?[\w])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/[\s]by[\s]/g,' / ').replace(/auto flow/g,'auto-flow');
/*
export default function length(data:string){
    if(data.match(/^-clamp\(/)){
        return data.replace(/^-/,'')
        .replace(/([,+-/*])/g,'$1 ')
        .replace(/([+-/*])/g,' $1')
    }else{
    return data.replace(/[-]?fit-content-([-]?\w+)/g,' fit-content( $1 )')
    .replace(/[-]([-]?[0-9])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/-auto/g,' auto')
    .replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/-(f|m)/g,'$1')
    }
}
export const lenByNumPer=(value:string)=>value.replace(/[-]([-]?[\w])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/[\s]by[\s]/g,' / ').replace(/auto flow/g,'auto-flow');


    // const lenNumPer=(value:string)=>value.replace(/[-]([-]?[\w])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/([a-z])([\d-])/g,'$1 $2');
    // const signedLenNumPer=(value:string)=>value.replace(/([\d])d([\d])/g,'$1.$2').replace(/([a-z])([\d-])/g,'$1 $2').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/[-]([a-z])/g,'$1');
    // const lenByNumPer=(value:string)=>value.replace(/[-]([-]?[\w])/g,' $1').replace(/([\d])d([\d])/g,'$1.$2').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%").replace(/[\s]by[\s]/g,' / ');
    // const lenFitContent=(value:string)=>value.replace(/fit-content-([-]?\w+)/,'fit-content( $1 )').replace(/[-]([-]?[\w])/g,' $1').replace(/([\d])d([\d])/g,' $1.$2 ').replace(/([\d])p[\s]/g,"$1% ").replace(/([\d])p$/,"$1%");
    */