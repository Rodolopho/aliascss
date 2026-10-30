import color from '../../compilers/color.js';
import {customColors} from '../../static/customColors.js';
import {cssVarWithDefault} from '../../utils/helper.js'
describe("CSS VAR WITH DEFAULT",()=>{
    test('cssVar()',()=>{
    
         expect(cssVarWithDefault('--red:primary900',color,{colors:customColors})).toBe('var(--red, var(--primary900,#42307D))')
    })
    test('cssVar()',()=>{
    
         expect(cssVarWithDefault('--red:200p')).toBe('var(--red, 200%)')
    })
    
   
})
