import element from '../../prefix/element-selector.js'

describe('Element Selector',()=>{
    test('Element Selector __',()=>{
        expect(element.process('__div-')).toEqual(['-',' > div'])
    })
    test('Element Selector __',()=>{
        expect(element.process('__div[data]-dn')).toEqual(['[data]-dn',' > div',])
    })

    test('Element Selector multi __',()=>{
        expect(element.process('__div__p_a--hover-bg-red')).toEqual(['--hover-bg-red',' > div > p a'])
    })
  

    test('Element Selector class ',()=>{
        expect(element.process('__.class__p_a--hover-bg-red')).toEqual(['--hover-bg-red',' > .class > p a'])
    })
    test('Element Selector class with bracket ',()=>{
        expect(element.process('__.(class-red.is-active)__p_a--hover-bg-red')).toEqual(['--hover-bg-red',' > .class-red.is-active > p a'])
    })
     test('Element Selector class with bracket ',()=>{
        expect(element.process('__.(error)_div-bgc-red')).toEqual(['-bgc-red',' > .error div'])
    })
})
