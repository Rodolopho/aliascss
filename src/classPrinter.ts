import { compiler as statementMaker} from './returnStatement.js';
import config from './config.js';
import { parseKeyframeStep, splitByCommaOutsideParens } from './utils/helper.js';
// import mapRawAttributeNames from './utils/browser-helper.js';
export default statementMaker;
type ClassPrinter = { [key: string]: any };
export let classPrinter: ClassPrinter = {
  invalidLists: new Set<string>(),   // was arrays + indexOf: O(n) per lookup
  classLists: new Set<string>(),
  doneGroups: new Set<string>(),     // class:name="…" groups already emitted
  doneKeyframes: new Set<string>(),   // add this
  buffer: [] as string[],            // CSS waiting to be written
  flushQueued: false,
  styleTagExists: false,
  customCheck: false,
  useColon:false,
  cls: {},
  kfs: {},
  kfNames:{},

  styleTag: null,
  createStyleTag() {
    if (this.styleTagExists === true) {
      return this.styleTag;
    }
    const styleTag = document.createElement('style');
    styleTag.id = 'styleAlias';
    document.getElementsByTagName('head')[0].appendChild(styleTag);
    // initialize @layer for reset, base, theme, components and utilities
    // [hidden] must win over any class that sets display (x-stack, d-flex…). !important in the
    // first layer beats every later layer and unlayered CSS; until-found keeps its own behaviour.
    const initLayer = document.createTextNode(
      `@layer ${config.layers.join(', ')};\n@layer reset{[hidden]:not([hidden="until-found"]){display:none!important}}`
    );
    styleTag.appendChild(initLayer);
    this.styleTag = styleTag;
    this.styleTagExists = true;
    return styleTag;
  },
  // you can always append a class if you like modify the look here if you want
  // Buffered: every append used to add a text node, and each one makes the browser
  // re-parse the whole <style> (slow on big pages). Now statements are collected and
  // written in one text node per microtask: still before the next paint, so no flash.
  appendToStyleTag(classStatement: string) {
    if (!classStatement) return;
    this.buffer.push(classStatement);
    if (!this.flushQueued) {
      this.flushQueued = true;
      queueMicrotask(() => this.flush());
    }
  },
  flush() {
    this.flushQueued = false;
    if (!this.buffer.length) return;
    const css = this.buffer.join('\n');
    this.buffer = [];
    this.createStyleTag().appendChild(document.createTextNode(css));
  },
  // compile dom stylesheet
  // show current style statement
  compile() {
    const classes = document.getElementById('styleAlias');
    if (classes) {
      const prettyPrint = classes.innerHTML
        .replace(/\}/g, '</br>}</br>')
        .replace(/\{/g, '{</br>&nbsp;&nbsp;&nbsp;&nbsp;');
      document.write(prettyPrint);
    } else {
      console.warn('There is not ACSS used in this document!!');
      alert('Could not found acss statements  in this Document!');
    }
  },

  // print className of el to style tag; gets statement from statementMaker.make(eachClass);
  print(el: HTMLElement) {
    
    // initialize class or acss-class value container
    let attrValue = '';
    const testRegExp=this.useColon? /^class[-_:]/: /^class[-_]/;
    const testRegExpKF=this.useColon? /^keyframes[-_:]/: /^keyframes[-_]/;
    // const rawCSS=/data-raw-css/;

    // if class
    if (el.getAttribute('class')) attrValue += ' ' + el.getAttribute('class');
    
    // if acss-class
    // if (el.getAttribute('acss-class')) attrValue += ' ' + el.getAttribute('acss-class');
    // new Update
    [...el.attributes].map((each)=>{
      // ------------
      // Raw-CSS Statement 

      // class-group
      if( testRegExp.test(each.name)){
            let value=each.value;
            let group=each.name.replace(testRegExp,'');
            const match=group.match(/\[(.)+\]/);
                  if(match){
                    group=group.replace(match[0],'');
                    value=value.trim().split(/\s+/).map(e=>match[0].replace(/^\[/,'').replace(/\]$/,'')+(/^[_-]/.test(e)?'':'-')+e).join(" ");  
                  }
              const key = group + '\u0000' + value;
              if (!this.doneGroups.has(key)) {
                this.doneGroups.add(key);
                const result = statementMaker.group(value, group);
                if (result) this.appendToStyleTag(result);
              }
           }
      // -------
          //  if( testRegExp.test(each.name)){
          //     const result = statementMaker.group(each.value, each.name.replace(testRegExp,''));
          //     if (result) {
          //         this.appendToStyleTag(result);
          //       //  return true;
          //     }
          //  }  
      if (testRegExpKF.test(each.name)) {
      const key = each.name.replace(testRegExpKF, '');          // already lower-case (HTML does that)
      const name = this.kfNames[key] ?? key;
      const doneKey = name + '\u0000' + each.value;
      if (!this.doneKeyframes.has(doneKey)) {                   // add once, like doneGroups
        this.doneKeyframes.add(doneKey);
        const returnPnV = (e: string[]) => e.map((i) => statementMaker.make(i, undefined, true)).join(';');
        let steps = '';
   
    each.value.trim().split(/\s+/).forEach((entry) => {
      // @50[…]  @50-[…]  @50%[…]  @[0,25,50][…]  @50-o-0  @[0,25]-o-0
      const step = parseKeyframeStep(entry);
      if (!step) {
        console.log('invalid Entry for AliasCSS keyframes processor : ' + entry + '(expected @50[…], @50class or @[0,50]class)');
        return;
      }
      steps += ` ${step.at} {${returnPnV(step.classes)}}`;
    });
    // each.value.trim().split(/\s+/).forEach((step: string) => {
    //   try {
    //     // @0[…]  @0-[…]  @50%[…]  @[0,25,50][…]  @[0,25,50]-[…]
    //     const m = step.match(/^@(\[[\d.,%]+\]|[\d.]+%?)-?(\[.*\])$/);
    //     if (!m) throw new Error('expected @50[...] or @[0,50][...]');
    //     const at = m[1].replace(/[\[\]%]/g, '');            // "0,25,50"
    //     steps += ` ${at.split(',').map((s) => s + '%').join(',')} {${returnPnV(
    //       splitByCommaOutsideParens(m[2].replace(/^\[|\]$/g, ''))
    //     )}}`;
    //   } catch (error) {
    //     console.log('invalid Entry for AliasCSS keyframes processor : ' + step, error);
    //   }
    // });
    if (steps) this.appendToStyleTag('@keyframes ' + name + '{\n' + steps + '\n}');
  }
}  
             
        })

    // if has value to process
    if (!attrValue.trim()) return;

    // has-test-group(for live update only)
    /* if (el.getAttribute('acss-group-test')) {
      const result = statementMaker.group(attrValue, el.getAttribute('acss-group-test')||'');
      const styleTag = document.querySelector('style#' + el.getAttribute('acss-group-test'));
      if (result) {
        if (styleTag) {
          styleTag.innerHTML = '';
          const createNewGroup = document.createTextNode(result);
          styleTag.appendChild(createNewGroup);
          //  return true;
        } else {
          const styleTag: any = document.createElement('style');
          styleTag.id = el.getAttribute('acss-group-test');
          document.getElementsByTagName('head')[0].appendChild(styleTag);
          const createNewGroup = document.createTextNode(result);
          styleTag.appendChild(createNewGroup);
        }
      }
    } */
    // -----------------------end of for live update

    // get class and trim out white spaces
    const tmpClassList = attrValue.trim().split(/\s+/);

    // looping class
    tmpClassList.forEach((eachClass: string) => {
      // escape repeated class name

      if (!this.classLists.has(eachClass) && !this.invalidLists.has(eachClass)) {
        // add to classlist for reference
        this.classLists.add(eachClass);

        //  var result=compiler.main(eachClass);
        const result = statementMaker.make(eachClass);
        //  console.log(result);

        if (result) {
          this.appendToStyleTag(result);
        } else {
          // not a valid ACSS classNames
          this.invalidLists.add(eachClass);
        }
      }
    });
  }, // end-of-main
  // returns css statement from current element
  compileElement(el: HTMLElement, list: [] = []) {
    const classList: string[] = list;
    let statement = ' ';
    // initialize class or acss-class value container
    let attrValue = '';
    const testRegExp=this.useColon? /^class[-_:]/: /^class[-_]/;
    // matchRegExp:/(?:(class|className|class[-_][\w-\[\]=_]+))=[\s*]?(?:["']\W+\s*(?:\w+)\()?["']([^'"]+)['"]/,
  // matchRegExpWithColon:/(?:(class|className|class[-_:][\w-\[\]=_]+))=[\s*]?(?:["']\W+\s*(?:\w+)\()?["']([^'"]+)['"]/,

    // if class
    if (el.getAttribute('class')) attrValue += ' ' + el.getAttribute('class');
    // New update 2023-aug-03
    
     [...el.attributes].map((each)=>{
      
           if( testRegExp.test(each.name)){
            let value=each.value;
            let group=each.name.replace(testRegExp,'');
            const match=group.match(/\[(.)+\]/);
                  if(match){
                    group=group.replace(match[0],'');
                    value=value.trim().split(/\s+/).map(e=>match[0].replace(/^\[/,'').replace(/\]$/,'')+(/^[_-]/.test(e)?'':'-')+e).join(" ");  
                  }
              const result = statementMaker.group(value, group);
              if (result) {
                  this.appendToStyleTag(result);
                //  return true;
              }
           }  
             
        })
    // if acss-class
    // if (el.getAttribute('acss-class')) attrValue += ' ' + el.getAttribute('acss-class');

    // if has value to process
    if (!attrValue.trim()) return;

    // get class and trim out whitespace
    const tmpClassList = attrValue.trim().split(/\s+/);

    // looping class
    tmpClassList.forEach((eachClass) => {
      // escape repeated className
      if (classList.indexOf(eachClass) === -1) {
        classList.push(eachClass);
        //  var result=compiler.main(eachClass);
        const result = statementMaker.make(eachClass);
        //  console.log(result);

        if (result) {
          statement += result + ' ';
          //  this.appendToStyleTag(result);
        }
      }
    });

    return statement;
  },
  // returns css statement from given element and child
  returnStatement($el: HTMLElement) {
    let statement = '';
    const classList: [] = [];
    const processOuterHtml= this.compileElement($el, classList);
    statement+=processOuterHtml ? processOuterHtml : '';

    // <template> element
    Array.prototype.forEach.call($el.querySelectorAll('template'), (template) => {
      // Array.prototype.forEach.call(template.content.querySelectorAll('[class],[acss-class]'), (e) => {
      Array.prototype.forEach.call(template.content.querySelectorAll('[class]'), (e) => {
        const result = this.compileElement(e, classList);
        statement += result ? result : '';
      });
    });

    // <html>

    // Array.prototype.forEach.call($el.querySelectorAll('[class],[acss-class]'), (e) => {
    Array.prototype.forEach.call($el.querySelectorAll('[class]'), (e) => {
      const result = this.compileElement(e, classList);
      statement += result ? result : '';
    });

    const groupAttr = this.useColon ? /^class[-_:]/ : /^class[-_]/;
    const groupOnly = (e: Element) => !e.hasAttribute('class') && [...e.attributes].some((a) => groupAttr.test(a.name));
    const all: Element[] = [...$el.querySelectorAll('*')];
    $el.querySelectorAll('template').forEach((t) => all.push(...t.content.querySelectorAll('*')));
    all.filter(groupOnly).forEach((e) => {
        const result = this.compileElement(e, classList);
        statement += result ? result : '';
    });

    return statement;
  },
  run(el: HTMLElement) {
    const $root = el || document;

    //  $root.dispatchEvent(event);
    $root.dispatchEvent(new CustomEvent('acss:init', { bubbles: true , detail:{aliascss:this}}));
    // mapRawAttributeNames().then(({ kfs, cls }) => {
    //     // Use the variables inside this block
    //     this.cls = cls;
    //     this.kfs = kfs;
    //   }).catch(error => {
    //     console.error("cannot initialize keyframes and class-grouping for case free names:", error);
    //   });
    
    //  const event = new Event('acss:init');

    

    // create a keyframes object to fix case-sensitive issue
     // (was: outerHTML of the whole page + regex, which serialises the entire document)
     const kfRoot = (el || document.body);
     const kfNodes: Element[] = [kfRoot, ...kfRoot.querySelectorAll('*')];
     kfRoot.querySelectorAll('template').forEach((t: HTMLTemplateElement) => kfNodes.push(...t.content.querySelectorAll('*')));
    //  kfNodes.forEach((node) => {
    //    for (const attr of node.attributes) {
    //      const m = attr.name.match(/^keyframes[-_:](.+)$/i);
    //      if (m) this.kfNames[m[1].toLowerCase()] = m[1];
    //    }
    //  });
    // Elements with only a group attribute (class-card="…") aren't matched by [class],
// so they're collected here, in the loop that already reads every attribute.
      const groupAttr = this.useColon ? /^class[-_:]/ : /^class[-_]/;
      const groupOnly: Element[] = [];
      kfNodes.forEach((node) => {
          let hasGroup = false;
          for (const attr of node.attributes) {
              const m = attr.name.match(/^keyframes[-_:](.+)$/i);
              if (m) this.kfNames[m[1].toLowerCase()] = m[1];
              if (groupAttr.test(attr.name)) hasGroup = true;
          }
          // Elements with class are printed by the [class] pass below
          if (hasGroup && !node.hasAttribute('class')) groupOnly.push(node);
      });
      groupOnly.forEach((node) => this.print(node));
     


    // <template> element
    Array.prototype.forEach.call($root.querySelectorAll('template'), (template) => {
      // Array.prototype.forEach.call(template.content.querySelectorAll('[class],[acss-class]'), (e) => {
      Array.prototype.forEach.call(template.content.querySelectorAll('[class]'), (e) => {
        this.print(e);
      });
      Array.prototype.forEach.call(template.content.querySelectorAll('[data-raw-css]'), (e) => {
        this.appendToStyleTag(e.getAttribute('data-raw-css'));
      });
    });

    // <html>

    // Array.prototype.forEach.call($root.querySelectorAll('[class],[acss-class]'), (e) => {
    Array.prototype.forEach.call($root.querySelectorAll('[class]'), (e) => {
      this.print(e);
    });
     Array.prototype.forEach.call($root.querySelectorAll('[data-raw-css]'), (e) => {
        this.appendToStyleTag(e.getAttribute('data-raw-css'));
      });
    this.flush();   // write the whole first pass in one go
  },

};
/*
import { compiler as statementMaker} from './returnStatement.js';
import config from './config.js';
import { splitByCommaOutsideParens} from './utils/helper.js';
// import mapRawAttributeNames from './utils/browser-helper.js';
export default statementMaker;
type ClassPrinter = { [key: string]: any };
export let classPrinter: ClassPrinter = {
  invalidLists: [],
  classLists: [],
  styleTagExists: false,
  customCheck: false,
  useColon:true,
  cls: {},
  kfs: {},
  kfNames:{},

  styleTag: null,
  createStyleTag() {
    if (this.styleTagExists === true) {
      return this.styleTag;
    }
    const styleTag = document.createElement('style');
    styleTag.id = 'styleAlias';
    document.getElementsByTagName('head')[0].appendChild(styleTag);
    // initialize @layer for reset, base, theme, components and utilities
    const initLayer = document.createTextNode(
      `@layer ${config.layers.join(', ')};`
    );
    styleTag.appendChild(initLayer);
    this.styleTag = styleTag;
    this.styleTagExists = true;
    return styleTag;
  },
  // you can always append a class if you like modify the look here if you want
  appendToStyleTag(classStatement: string) {
    const createNewClass = document.createTextNode(classStatement);
    this.createStyleTag().appendChild(createNewClass);
  },
  // compile dom stylesheet
  // show current style statement
  compile() {
    const classes = document.getElementById('styleAlias');
    if (classes) {
      const prettyPrint = classes.innerHTML
        .replace(/\}/g, '</br>}</br>')
        .replace(/\{/g, '{</br>&nbsp;&nbsp;&nbsp;&nbsp;');
      document.write(prettyPrint);
    } else {
      console.warn('There is not ACSS used in this document!!');
      alert('Could not found acss statements  in this Document!');
    }
  },

  // print className of el to style tag; gets statement from statementMaker.make(eachClass);
  print(el: HTMLElement) {
    
    // initialize class or acss-class value container
    let attrValue = '';
    const testRegExp=this.useColon? /class[-_:]/: /class[-_]/;
    const testRegExpKF=this.useColon? /keyframes[-_:]/: /keyframes[-_]/;
    // const rawCSS=/data-raw-css/;

    // if class
    if (el.getAttribute('class')) attrValue += ' ' + el.getAttribute('class');
    
    // if acss-class
    // if (el.getAttribute('acss-class')) attrValue += ' ' + el.getAttribute('acss-class');
    // new Update
    [...el.attributes].map((each)=>{
      // ------------
      // Raw-CSS Statement 

      // class-group
      if( testRegExp.test(each.name)){
            let value=each.value;
            let group=each.name.replace(testRegExp,'');
            const match=group.match(/\[(.)+\]/);
                  if(match){
                    group=group.replace(match[0],'');
                    value=value.trim().split(/\s+/).map(e=>match[0].replace(/^\[/,'').replace(/\]$/,'')+(/^[_-]/.test(e)?'':'-')+e).join(" ");  
                  }
              const result = statementMaker.group(value, group);
              if (result) {
                  this.appendToStyleTag(result);
                //  return true;
              }
           }
      // -------
          //  if( testRegExp.test(each.name)){
          //     const result = statementMaker.group(each.value, each.name.replace(testRegExp,''));
          //     if (result) {
          //         this.appendToStyleTag(result);
          //       //  return true;
          //     }
          //  }  
           if( testRegExpKF.test(each.name)){
            const key=each.name.replace(testRegExpKF,'');
              let kfStatement='@keyframes '+ this.kfNames[key] +"{\n";
              const returnPnV=(e:string[])=>e.map((i)=>statementMaker.make(i,undefined,true)).join(";");
              const split=each.value.trim().split(/\s+/);
              split.forEach((each:string) => {
                try {
                  const[at,pNv]=each.replace(/\]\[/,']-[').replace("-","=").split("=");
                 // const result=returnPnV(pNv.replace(/^\[|\]$/g,'').split(','));
                  const result=returnPnV(splitByCommaOutsideParens(pNv.replace(/^\[|\]$/g,'')));
                  kfStatement+=` ${at.replace('@','').replace(/:/g,',').replace(/,/g,"%,").replace(/[\[|\]]/g,'')}% {${result?result:''}}`
                } catch (error) {
                  console.log('invalid Entry for AliasCSS keyframes processor : '+each,error);
                }
                
              });
               this.appendToStyleTag(kfStatement+ "\n}");
           }  
             
        })

    // if has value to process
    if (!attrValue.trim()) return;

    // has-test-group(for live update only)
    /* if (el.getAttribute('acss-group-test')) {
      const result = statementMaker.group(attrValue, el.getAttribute('acss-group-test')||'');
      const styleTag = document.querySelector('style#' + el.getAttribute('acss-group-test'));
      if (result) {
        if (styleTag) {
          styleTag.innerHTML = '';
          const createNewGroup = document.createTextNode(result);
          styleTag.appendChild(createNewGroup);
          //  return true;
        } else {
          const styleTag: any = document.createElement('style');
          styleTag.id = el.getAttribute('acss-group-test');
          document.getElementsByTagName('head')[0].appendChild(styleTag);
          const createNewGroup = document.createTextNode(result);
          styleTag.appendChild(createNewGroup);
        }
      }
    } */
    // -----------------------end of for live update
/*
    // get class and trim out white spaces
    const tmpClassList = attrValue.trim().split(/\s+/);

    // looping class
    tmpClassList.forEach((eachClass: string) => {
      // escape repeated class name

      if (this.classLists.indexOf(eachClass) === -1 && this.invalidLists.indexOf(eachClass) === -1) {
        // add to classlist for reference
        this.classLists.push(eachClass);

        //  var result=compiler.main(eachClass);
        const result = statementMaker.make(eachClass);
        //  console.log(result);

        if (result) {
          this.appendToStyleTag(result);
        } else {
          // not a valid ACSS classNames
          this.invalidLists.push(eachClass);
        }
      }
    });
  }, // end-of-main
  // returns css statement from current element
  compileElement(el: HTMLElement, list: [] = []) {
    const classList: string[] = list;
    let statement = ' ';
    // initialize class or acss-class value container
    let attrValue = '';
    const testRegExp=this.useColon? /class[-_:]/: /class[-_]/;
    // matchRegExp:/(?:(class|className|class[-_][\w-\[\]=_]+))=[\s*]?(?:["']\W+\s*(?:\w+)\()?["']([^'"]+)['"]/,
  // matchRegExpWithColon:/(?:(class|className|class[-_:][\w-\[\]=_]+))=[\s*]?(?:["']\W+\s*(?:\w+)\()?["']([^'"]+)['"]/,

    // if class
    if (el.getAttribute('class')) attrValue += ' ' + el.getAttribute('class');
    // New update 2023-aug-03
    
     [...el.attributes].map((each)=>{
      
           if( testRegExp.test(each.name)){
            let value=each.value;
            let group=each.name.replace(testRegExp,'');
            const match=group.match(/\[(.)+\]/);
                  if(match){
                    group=group.replace(match[0],'');
                    value=value.trim().split(/\s+/).map(e=>match[0].replace(/^\[/,'').replace(/\]$/,'')+(/^[_-]/.test(e)?'':'-')+e).join(" ");  
                  }
              const result = statementMaker.group(value, group);
              if (result) {
                  this.appendToStyleTag(result);
                //  return true;
              }
           }  
             
        })
    // if acss-class
    // if (el.getAttribute('acss-class')) attrValue += ' ' + el.getAttribute('acss-class');

    // if has value to process
    if (!attrValue.trim()) return;

    // get class and trim out whitespace
    const tmpClassList = attrValue.trim().split(/\s+/);

    // looping class
    tmpClassList.forEach((eachClass) => {
      // escape repeated className
      if (classList.indexOf(eachClass) === -1) {
        classList.push(eachClass);
        //  var result=compiler.main(eachClass);
        const result = statementMaker.make(eachClass);
        //  console.log(result);

        if (result) {
          statement += result + ' ';
          //  this.appendToStyleTag(result);
        } else {
          // not a valid ACSS classNames
          console.log('Not a valid Aliascss class name:' + eachClass);
        }
      }
    });

    return statement;
  },
  // returns css statement from given element and child
  returnStatement($el: HTMLElement) {
    let statement = '';
    const classList: [] = [];
    const processOuterHtml= this.compileElement($el, classList);
    statement+=processOuterHtml ? processOuterHtml : '';

    // <template> element
    Array.prototype.forEach.call($el.querySelectorAll('template'), (template) => {
      // Array.prototype.forEach.call(template.content.querySelectorAll('[class],[acss-class]'), (e) => {
      Array.prototype.forEach.call(template.content.querySelectorAll('[class]'), (e) => {
        const result = this.compileElement(e, classList);
        statement += result ? result : '';
      });
    });

    // <html>

    // Array.prototype.forEach.call($el.querySelectorAll('[class],[acss-class]'), (e) => {
    Array.prototype.forEach.call($el.querySelectorAll('[class]'), (e) => {
      const result = this.compileElement(e, classList);
      statement += result ? result : '';
    });

    return statement;
  },
  run(el: HTMLElement) {
    const $root = el || document;

    //  $root.dispatchEvent(event);
    $root.dispatchEvent(new CustomEvent('acss:init', { bubbles: true , detail:{aliascss:this}}));
    // mapRawAttributeNames().then(({ kfs, cls }) => {
    //     // Use the variables inside this block
    //     this.cls = cls;
    //     this.kfs = kfs;
    //   }).catch(error => {
    //     console.error("cannot initialize keyframes and class-grouping for case free names:", error);
    //   });
    
    //  const event = new Event('acss:init');

    

    // create a keyframes object to fix case-sensitive issue
     (el||document.body).outerHTML.match(/keyframes-[a-z0-9_-]+(?==)/gi)?.forEach((each)=>{
      this.kfNames[each.replace('keyframes-','').toLowerCase()]=each.replace('keyframes-','');

     })
     


    // <template> element
    Array.prototype.forEach.call($root.querySelectorAll('template'), (template) => {
      // Array.prototype.forEach.call(template.content.querySelectorAll('[class],[acss-class]'), (e) => {
      Array.prototype.forEach.call(template.content.querySelectorAll('[class]'), (e) => {
        this.print(e);
      });
      Array.prototype.forEach.call(template.content.querySelectorAll('[data-raw-css]'), (e) => {
        this.appendToStyleTag(e.getAttribute('data-raw-css'));
      });
    });

    // <html>

    // Array.prototype.forEach.call($root.querySelectorAll('[class],[acss-class]'), (e) => {
    Array.prototype.forEach.call($root.querySelectorAll('[class]'), (e) => {
      this.print(e);
    });
     Array.prototype.forEach.call($root.querySelectorAll('[data-raw-css]'), (e) => {
        this.appendToStyleTag(e.getAttribute('data-raw-css'));
      });
  },

};*/