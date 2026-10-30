
import statementMaker, { classPrinter } from '../classPrinter.js'
const AliasCSS = {
  pushURL: null,
  // compile class and returns class statement i.e .br5px{.br5px{border-radius:5px ;}}
  compile(className: string) {
    return this.statementMaker.make(className);
  },

  print() {
    return this.classPrinter.compile();
  },
  // style="{AliasCSS.inline('fs10px br5px)}"
  // inline(str: string) {
  //   return this.statementMaker.groupForStyle(str);
  // },
  run(el: any) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el && el.toString().includes('HTML')) {
      AliasCSS.classPrinter.run(el);
    }
  },


  toString() {
    return 'AliasCSS Object';
  },
  classPrinter,

  // takes custom className and defination  key,value or {key:value} //{'outline-color':'outline-color: blue;'}
  // no Psedu or anythings
  extend(a: any, b: any, c: any) {
    this.statementMaker.prebuild(a, b, c);
  },

  addCustom(custom: { [key: string]: any }) {
    Object.keys(custom).forEach((key) => {
      this.statementMaker.addCustom(key, custom[key]);
    });
  },
  statementMaker,
};

// @ts-ignore
if (!window.AliasCSS) {
  // @ts-ignore
  window.AliasCSS = AliasCSS;
}


(() => {
  const printer = AliasCSS.classPrinter;

  // Watch the whole document (not just <body>): class changes on <html>, such as a
  // dark-mode toggle, are picked up too.
  const OPTIONS: MutationObserverInit = { childList: true, subtree: true, attributes: true };

  // Attributes AliasCSS reads: class, class:group / class-group, keyframes-name, data-raw-css
  const RELEVANT_ATTR = /^(class|keyframes[-_:]|data-raw-css$)/;

  const rawDone = new Set<string>();
  const addRawCSS = (el: Element) => {
    const raw = el.getAttribute('data-raw-css');
    if (raw && !rawDone.has(raw)) {
      rawDone.add(raw);
      printer.appendToStyleTag(raw);
    }
  };

  // Compile a single element: class, class groups, keyframes, raw CSS
  const compileOne = (el: Element) => {
    // keyframes names keep their case (attribute names are lowercased by the browser)
    for (const attr of el.attributes) {
      const m = attr.name.match(/^keyframes[-_:](.+)$/i);
      if (m && !printer.kfNames[m[1].toLowerCase()]) printer.kfNames[m[1].toLowerCase()] = m[1];
    }
    printer.print(el as HTMLElement);
    addRawCSS(el);
  };

  // Compile an added element and everything inside it. Only new/changed nodes are
  // scanned, instead of re-running the whole page on every mutation.
  const scan = (root: Element) => {
    compileOne(root);
    root.querySelectorAll('*').forEach(compileOne);
    root.querySelectorAll('template').forEach((t) => t.content.querySelectorAll('*').forEach(compileOne));
  };

  const start = () => {
    printer.run();   // first full pass (also fires acss:init)

    const observer = new MutationObserver((mutations) => {
      observer.disconnect();   // our own writes must not trigger another pass
      for (const m of mutations) {
        const target = m.target as Element;
        // skip AliasCSS's own <style id="styleAlias">
        if (printer.styleTag && (target === printer.styleTag || printer.styleTag.contains(target))) continue;

        if (m.type === 'attributes') {
          if (m.attributeName && RELEVANT_ATTR.test(m.attributeName)) compileOne(target);   // only this element changed
        } else {
          m.addedNodes.forEach((n) => { if (n.nodeType === Node.ELEMENT_NODE) scan(n as Element); });
        }
      }
      printer.flush();   // write everything found in this batch at once
      observer.observe(document.documentElement, OPTIONS);
    });

    observer.observe(document.documentElement, OPTIONS);
  };

  // Works with or without `defer`: in <head> without defer, <body> doesn't exist yet,
  // so nothing touches the DOM until it has been parsed.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();/*
import statementMaker, { classPrinter } from '../classPrinter.js'
const AliasCSS = {
  pushURL: null,
  // compile class and returns class statement i.e .br5px{.br5px{border-radius:5px ;}}
  compile(className: string) {
    return this.statementMaker.make(className);
  },

  print() {
    return this.classPrinter.compile();
  },
  // style="{AliasCSS.inline('fs10px br5px)}"
  // inline(str: string) {
  //   return this.statementMaker.groupForStyle(str);
  // },
  run(el: any) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el && el.toString().includes('HTML')) {
      AliasCSS.classPrinter.run(el);
    }
  },
 

  toString() {
    return 'AliasCSS Object';
  },
  classPrinter,

  // takes custom className and defination  key,value or {key:value} //{'outline-color':'outline-color: blue;'}
  // no Psedu or anythings
  extend(a: any, b: any, c: any) {
    this.statementMaker.prebuild(a, b, c);
  },
  
  addCustom(custom: { [key: string]: any }) {
    Object.keys(custom).forEach((key) => {
      this.statementMaker.addCustom(key, custom[key]);
    });
  },
  statementMaker,
};

// @ts-ignore
if (!window.AliasCSS) {
  // @ts-ignore
  window.AliasCSS = AliasCSS;
}


(() => {
  const runScript = () => {
    AliasCSS.classPrinter.run();
  };

  // 1. Run after initial DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runScript);
  } else {
    runScript(); // DOM already parsed, run immediately
  }

  // 2. Re-run on every DOM change and attribute change
  const observer = new MutationObserver(() => {
    observer.disconnect();       // pause to avoid infinite loop
    runScript();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeOldValue: true,
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeOldValue: true,
  });
})();
*/