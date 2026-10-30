import color from './color.js';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default function gradient(datas: string, custom: { [key: string]: { [key: string]: string } }) {
  datas = datas.replace(/^[-]/, '');
  let masterHolder = '';
  datas.split('__').forEach((data) => {
    if(data.match(/[-]?(((repeating-)?(conic|linear|radial)-gradient)|(rrg|rg|lg|rcg|cg|rcg|rlg))[\(]/)){
      masterHolder+=data.replace(/[_]/g,' ')+', ';

    }
    // ".", "/" and "%" are allowed so stops like red/0.5, 0.5turn and 30% aren't cut off (fix 4)
    const matched = data.match(
      /[-]?(((repeating-)?(conic|linear|radial)-gradient)|(rrg|rg|lg|rcg|cg|rcg|rlg))([-_][\w_.\/#%-]+)/,
    );

    if (matched) {
      const grad = matched[1];
      let gradientFunc = '';
      let holder = '';
      // "%" works exactly like "p", and "." between digits exactly like "d" (12.5p = 12d5p)
      data = matched[6].replace(/^[-]([a-z#])/, '$1').replace(/%/g, 'p').replace(/(?<!\/\d*)(\d)\.(\d)/g, '$1d$2');   // not in alpha: red/0.5 stays as is
      if (alias.hasOwnProperty(grad)) {
        // set gradient to gradient func e.g lineargradient()
        gradientFunc = alias[grad];
        const isLinear = /linear/.test(gradientFunc);
        const isConic = /conic/.test(gradientFunc);
        // For Css-Var
        if(data.match(/^--[a-zA-Z]/)){
            masterHolder+=`${gradientFunc}(var(${data})), `;
            return
        }

        // setting  direction/angle/position/shape e.g right/45deg/center/circle
        const m1 = /^[-]?-?[0-9]+[d]?[0-9]*(deg|grad|rad|turn)/;
        if (m1.test(data)) {
          const m = m1.exec(data);
          if (m) {
            const angle = m[0].replace(/[-]([-])?/,' $1').replace(/[d](?=[0-9])/, '.');
            holder += (isConic ? ' from' : '') + angle + ', ';            // conic needs "from 45deg" (fix 5)
            data = data.replace(m[0], '');
          }
        } else {
          const m = DIRECTION.exec(data);                                 // every alias key, longest first (fix 1)
          if (m) {
            let dir = alias[m[1]];
            // a linear gradient takes "to <side>", radial/conic take "at <position>" (fix 2)
            if (isLinear && !/^to /.test(dir)) dir = 'to ' + dir;
            else if (!isLinear && !/^to /.test(dir)) dir = 'at ' + dir;
            holder += dir + ', ';
            data = data.replace(m[1], '');
          }
        }

        data = data
          .replace(/_([0-9]+)[d]([0-9])/g, ' _$1.$2')
          .replace(/_/g, ' ')
          .replace(/-/g, ',');

        // Colours first, exactly as before: any token (red, f00, 00f, slateTheme3, 25500000080p…),
        // now also with alpha (red/0.5) (fix 4). Converted colours are parked behind placeholders so
        // the number fixes below can't touch them: #d9d9e0 used to become #d9.9e0 (fix 3).
        const colors: string[] = [];
        data = data.replace(/(^|[,])(#?[A-Za-z0-9]+(?:\/[0-9.]+)?)/g, (mch, sep, value) => {
          const processedColor = color(value, custom);
          if (!processedColor) return mch;
          colors.push(processedColor);
          return ', \u0000' + (colors.length - 1) + '\u0000';
        });

        data = data.replace(/(?<=[0-9])[p](?=[\W]|$)/g, '%').replace(/([0-9])[d]([0-9])/g,'$1.$2');
        data = data.replace(/\u0000(\d+)\u0000/g, (_m, i) => colors[Number(i)]);

        holder += data.replace(/^[,]/, '').replace(/[_]/g, '');

        // keep the original spacing: the final ",50%" -> " 50%" step below relies on " )"
        masterHolder += gradientFunc + '(' + holder.replace(/,$/, '') + ' ),';
      } else {
        return null;
      }
    } // EOF IF MATACHED
  });

  return masterHolder.replace(/,[\s]?$/, '').replace(/[,]([0-9]+[\.]?[0-9]*(%|px|em|rem|in|mm|cm|in|vw|vh)(?!\)))/g,' $1');
}

const alias: { [key: string]: string } = {
  // gradient
  cg: 'conic-gradient',
  rcg: 'repeating-conic-gradient',
  'repeating-conic-gradient': 'repeating-conic-gradient',
  'conic-gradient': 'conic-gradient',

  lg: 'linear-gradient',
  'linear-gradient': 'linear-gradient',
  rg: 'radial-gradient',
  'radial-gradient': 'radial-gradient',
  rlg: 'repeating-linear-gradient',
  'repeating-linear-gradient': 'repeating-linear-gradient',
  rrg: 'repeating-radial-gradient',
  'repeating-radial-gradient': 'repeating-radial-gradient',
  // direction ((to-)?(right|left|top|bottom)?(right|left|top|bottom))|([t]?[rltb]?[rltb])(?=[0-9-])
  r: 'right',
  right: 'right',
  bottom: 'bottom',
  b: 'bottom',
  t: 'top',
  top: 'top',
  l: 'left',
  left: 'left',

  'top-left': 'top left',
  'top-right': 'top right',
  'bottom-right': 'bottom right',
  'bottom-left': 'bottom left',
  'left-top': 'left top',
  'right-top': 'right top',
  'right-bottom': 'right bottom',
  'left-bottom': 'left bottom',

  tl: 'top left',
  tr: 'top right',
  br: 'bottom right',
  bl: 'bottom left',
  lt: 'left top',
  rt: 'right top',
  rb: 'right bottom',
  lb: 'left bottom',

  tor: 'to right',
  'to-right': 'to right',
  'to-bottom': 'to bottom',
  tb: 'to bottom',
  tt: 'to top',
  'to-top': 'to top',
  tol: 'to left',
  'to-left': 'to left',
  'to-top-left': 'to top left',
  'to-top-right': 'to top right',
  'to-bottom-right': 'to bottom right',
  'to-bottom-left': 'to bottom left',
  'to-left-top': 'to left top',
  'to-right-top': 'to right top',
  'to-right-bottom': 'to right bottom',
  'to-left-bottom': 'to left bottom',
  // shr
  ttl: 'to top left',
  ttr: 'to top right',
  tbr: 'to bottom right',
  tbl: 'to bottom left',
  tlt: 'to left top',
  trt: 'to right top',
  trb: 'to right bottom',
  tlb: 'to left bottom',

'closest-side':'cs',
'closest-corner':'cc',
'farthest-side':'fs'	,
'farthest-corner':'fc',
};

// Direction/position keys (not the gradient names or the shape keywords), longest first so
// "to-top-left" wins over "to-top", and a key must be followed by "-", "_" or the end:
// "r" doesn't match the start of "red".
const DIRECTION = new RegExp(
  '^(' +
    Object.keys(alias)
      .filter((k) => !/gradient$|^(cg|rcg|lg|rg|rlg|rrg)$|^(closest|farthest)-/.test(k))
      .sort((a, b) => b.length - a.length)
      .map(escape)
      .join('|') +
    ')(?=[-_]|$)',
);