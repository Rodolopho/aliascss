import extractClassNamesFromFile from "./extractClassNamesFromFile.js";
import { compiler as statementMaker } from "../returnStatement.js";
import config from "../config.js";
import fs from "fs";
import fg from "fast-glob";
import path from "path";
import postcss from "postcss";
import postcssDiscardDuplicates from "postcss-discard-duplicates";
import cssnano from "cssnano";
import chokidar from "chokidar";
import sortMediaQueries from "postcss-sort-media-queries";
import { splitByCommaOutsideParens } from "../utils/helper.js";

const init: { [key: string]: any } = {
  classList: [],
  groups: [],
  input: "",
  output: "",
  "--file": false,
  statementMaker,
  config,
  "--module": false,
  rawCSS: "",
  layers: [],
  initializedLayer: false,
  customGroupStatement: "",
  minify: false,
  globPattern: "",
};

export default async function main(config: { [key: string]: any; input: string | string[] }) {
  initialize(config);
  if (init.config.prefix) init.statementMaker.prefix = init.config.prefix;

  if (init.input && (init.output || init["--file"])) {
    fileCache.clear();
    // Per-file outputs (.css / .module.css) only when one of them is turned on,
    // and awaited: before, these ran in the background and errors were lost.
    if (init["--file"] || init["--module"]) {
      const input = fg.sync(init.input, { dot: true });
      await Promise.all(input.map((file) => createCSSFileByFile(file, true)));
    }

    if (init.output) {
      await globalCSSCompiler();
    }
  } else {
    console.error("Please Provide input, output or set '--file' to true");
  }
}

// ---------------------------------------------------------------------------
// Build state for the main output file
// ---------------------------------------------------------------------------
const fileCache = new Map<string, string>(); // absolute file path → its compiled CSS
let building: Promise<void> | null = null;   // the build that is running right now
let rebuildQueued = false;                   // a change arrived during that build

function preamble(): string {
  let css = "";
  if (Array.isArray(init.layers) && init.layers.length > 0) {
    css += `@layer ${init.layers.join(", ")};\n\n`;
    init.initializedLayer = true;
  }
  if (init.rawCSS) {
    css += `/* Start :-----------ACSS:From aliasCSSConfig.statement------------------------*/\n${init.rawCSS}\n/* End :-----------ACSS aliasCSSConfig.statement----------------------------*/\n\n`;
  }
  if (init.customGroupStatement) {
    css += `/* Start :-----------ACSS:From aliasCSSConfig.group------------------------*/\n${init.customGroupStatement}\n/* End :-----------ACSS aliasCSSConfig.group----------------------------*/\n\n`;
  }
  return css;
}

async function buildOnce() {
  const files = fg.sync(init.globPattern, { dot: true, absolute: true });
  const current = new Set(files);
  for (const key of fileCache.keys()) if (!current.has(key)) fileCache.delete(key); // deleted files

  let css = preamble();
  for (const file of files) {
    let fileCss = fileCache.get(file);
    if (fileCss === undefined) {
      try {
        fileCss = compileFile(file, config, statementMaker, [])[0];
      } catch (error) {
        console.log('\x1b[31m', "AliasCSS couldn't compile " + path.relative(".", file));
        console.log(error);
        fileCss = "";
      }
      fileCache.set(file, fileCss);
    }
    const name = path.relative(".", file);
    css += `/* Start :-----------ACSS ${name}------------------------*/\n${fileCss}\n/* End :-----------ACSS ${name}----------------------------*/\n\n`;
  }

  // Same rule appearing in several files is removed here (postcss-discard-duplicates)
  css = await postcssProcess(css, [postcssDiscardDuplicates], init.minify);

  // Write once, atomically: a dev server never sees a half-written or empty file
  const tmp = init.output + ".tmp";
  fs.writeFileSync(tmp, css);
  fs.renameSync(tmp, init.output);
  console.log(`AliasCSS compiled ${files.length} file(s) to ${init.output}`);
}

// Builds the main CSS file. Only files that changed since the last build are
// recompiled (the rest come from fileCache). Calls that arrive while a build is
// running don't start a second build that writes the same file at the same time:
// they mark the build as dirty and it runs once more when it finishes.
export async function globalCSSCompiler() {
  if (!init.globPattern || !init.output) {
    console.error("Please Provide input, output or set '--file' to true");
    return;
  }
  if (building) {
    rebuildQueued = true;
    return building;
  }
  building = (async () => {
    do {
      rebuildQueued = false;
      await buildOnce();
    } while (rebuildQueued);
  })();
  try {
    await building;
  } finally {
    building = null;
  }
}

export function compileFile(
  file: string,
  config: any,
  statementMaker: { make: (a: string, b?: any, c?: any) => string; group: (a: string, b: string) => string; rawCSS?: string; customGroupStatement?: string },
  globalClassList: string[]
) {
  let [globalStatement, compiledStatement, moduleStatement] = ["", "", ""];

  if (statementMaker.rawCSS) {
    compiledStatement += `/* From:aliacss.config.statement */\n${statementMaker.rawCSS}\n/* -----End:aliacss.config.statement----- */\n\n`;
    moduleStatement += `/* From:aliacss.config.statement */\n${statementMaker.rawCSS}\n/* ------End:aliacss.config.statement----- */\n\n`;
  }
  if (statementMaker.customGroupStatement) {
    compiledStatement += `/* From:aliacss.config.group  */\n${statementMaker.customGroupStatement}\n/* -----End:aliacss.config.group----- */\n\n`;
    moduleStatement += `/* From:aliacss.config.group  */\n${statementMaker.customGroupStatement}\n/* -----End:aliacss.config.group----- */\n\n`;
  }

  const [classList, groups, keyframe, rawCSSStatement] = extractClassNamesFromFile(file, config);

  if (rawCSSStatement) {
    globalStatement += rawCSSStatement + "\n";
    compiledStatement += rawCSSStatement + "\n";
  }

  for (const key in groups) {
    if (Object.prototype.hasOwnProperty.call(groups, key)) {
      if (/^module=/.test(key)) {
        moduleStatement += statementMaker.group(groups[key], key.replace(/module=/, "")) + "\n";
      } else {
        const gpStatement = statementMaker.group(groups[key], key);
        globalStatement += gpStatement + "\n";
        compiledStatement += gpStatement + "\n";
      }
    }
  }

  classList.forEach((e: string) => {
    const statement = statementMaker.make(e);
    if (statement) {
      if (globalClassList.indexOf(e) === -1) {
        globalStatement += statement + "\n";
        globalClassList.push(e);
      }
      compiledStatement += statement + "\n";
    }
  });

  for (const key in keyframe) {
    if (Object.prototype.hasOwnProperty.call(keyframe, key)) {
      const kfStatement = keyframesStatement(key, keyframe[key], statementMaker);
      globalStatement += kfStatement + "\n";
      compiledStatement += kfStatement + "\n";
    }
  }

  return [globalStatement, compiledStatement, moduleStatement];
}

export function groupStatement(name: string, classNames: string, statementMaker: { group: (a: string, b: string) => string }) {
  return statementMaker.group(classNames, name) + "\n";
}

export function keyframesStatement(name: string, timeLine: string, statementMaker: { make: (a: string, b?: string | null, c?: boolean) => string }) {
  let kfStatement = "@keyframes " + name + "{\n";
  const returnPnV = (e: string[]) => e.map((i) => statementMaker.make(i, null, true)).join(";");
  const split = timeLine.split(/\s+/);
  split.forEach((each: string) => {
    try {
      const [at, pNv] = each.replace(/\]\[/, "]-[").replace("-", "=").split("=");
      kfStatement += ` ${at.replace("@", "").replace(/:/g, ",").replace(/,/g, "%,").replace(/[\[|\]]/g, "")}% {${returnPnV(
        splitByCommaOutsideParens(pNv.replace(/^\[|\]$/g, ""))
      )}}`;
    } catch (error) {
      console.error("Not a valid entry for AliasCSS keyframes processor : " + each, error);
    }
  });
  return kfStatement + "\n}\n";
}

export async function createCSSFileByFile(file: string, bool: boolean = false) {
  if (!fs.existsSync(file)) return;
  const [, content, module] = compileFile(file, config, statementMaker, []);

  if (init["--module"] && module.trim()) {
    try {
      fs.writeFileSync(file + ".module.css", module);
      console.log("AliasCSS compiled", path.relative(".", file), "module Locally ");
    } catch (error) {
      console.log('\x1b[31m', "Couldn't able to append/create locally from " + file);
      console.log(error);
    }
  }

  if (init["--file"]) {
    try {
      fs.writeFileSync(file + ".css", content);
      await postify(file + ".css", [postcssDiscardDuplicates], init.minify);
      console.log("AliasCSS compiled", path.relative(".", file), "Locally");
    } catch (error) {
      console.log('\x1b[31m', "Couldn't able to append/create locally from " + file);
      console.log(error);
    }
  }
}

export async function postcssProcess(css: string, plugin: any[], minify: boolean = false, sort: "mobile-first" | "desktop-first" = "mobile-first") {
  const plugins = [...plugin, sortMediaQueries({ sort })];
  if (minify) plugins.push(cssnano);
  const result = await postcss(plugins).process(css, { from: undefined });
  return result.css;
}

export async function postify(file: string, plugin: any[], minify: boolean = false, sort: "mobile-first" | "desktop-first" = "mobile-first") {
  if (!fs.existsSync(file)) return;
  const data = fs.readFileSync(file, "utf-8");
  fs.writeFileSync(file, await postcssProcess(data, plugin, minify, sort));
}

export function writeStatementToFile(file: string, content: string, from?: string) {
  if (init.output) {
    try {
      fs.writeFileSync(
        init.output,
        `\n/* Start :-----------ACSS:From aliasCSSConfig.${from}------------------------*/\n${content}\n/* End :-----------ACSS aliasCSSConfig.${from}----------------------------*/\n`,
        { flag: "a+" }
      );
      console.log("AliasCSS compiled", `[aliasCSSConfig.${from}]`, "aliascss.config.js");
    } catch (error) {
      console.log('\x1b[31m', `Couldn't able to append/create [key:${from}] from alias.config.js`);
      console.log(error);
    }
  }
}

export function initialize(configFile: { [key: string]: any }) {
  if (configFile.hasOwnProperty("input")) {
    init.input = configFile.input;
    init.globPattern = configFile.input;
  }
  if (configFile.hasOwnProperty("layers") && Array.isArray(configFile.layers)) {
    init.layers = configFile.layers;
  } else {
    init.layers = config.layers;
  }
  if (configFile.hasOwnProperty("prefix")) {
    init.config.prefix = configFile.prefix;
  }
  if (configFile.hasOwnProperty("output")) {
    const op = configFile.output;
    if (op.hasOwnProperty("location")) init.output = op.location;
    if (op.hasOwnProperty("--file") && op["--file"] === true) init["--file"] = true;
  }
  if (configFile.hasOwnProperty("custom") && typeof configFile.custom === "object") {
    Object.keys(configFile.custom).forEach((key) => {
      init.statementMaker.addCustom(key, configFile.custom[key]);
    });
  }
  if (configFile.hasOwnProperty("prebuild")) {
    init.statementMaker.prebuild(configFile.prebuild);
  }
  if (configFile.hasOwnProperty("ignore") && Array.isArray(configFile.ignore)) {
    configFile.ignore.forEach((each: string) => init.config.ignore.push(each.trim()));
  }
  if (configFile.hasOwnProperty("--module") && configFile.hasOwnProperty("importModuleAs")) {
    init["--module"] = true;
    init.config.useCSSModule = true;
    init.config.matchCSSModuleFunction = init.config.createCSSModuleRegex(configFile.importModuleAs);
  }
  if (configFile.hasOwnProperty("minify")) {
    init.minify = configFile.minify;
  }
  if (configFile.hasOwnProperty("extractorFunction")) {
    init.config.useExtractorFunction = configFile.extractorFunction.trim() ? true : false;
    if (init.config.useExtractorFunction) init.config.matchExtractorFunction = init.config.createExtractorRegex(configFile.extractorFunction);
  } else {
    init.config.useExtractorFunction = true;
    init.config.matchExtractorFunction = init.config.createExtractorRegex("String");
  }
  if (configFile.hasOwnProperty("extend") && typeof configFile.extend === "object") {
    init.statementMaker.extend(configFile.extend);
  }
  if (configFile.hasOwnProperty("useColon")) {
    init.config.useColon = configFile.useColon;
  }
  if (configFile.hasOwnProperty("media") && typeof configFile.media === "object") {
    init.statementMaker.addMedia(configFile.media);
  }
  if (configFile.hasOwnProperty("statement")) {
    init.rawCSS = configFile.statement;
    init.statementMaker.rawCSS = configFile.statement;
  }
  if (configFile.hasOwnProperty("group")) {
    init.customGroupStatement = init.statementMaker.groupObj(configFile.group);
    init.statementMaker.customGroupStatement = init.statementMaker.groupObj(configFile.group);
  }
}

export async function watch(config: { [key: string]: any; input: string | string[] }) {
  await main(config);

  const outputAbs = init.output ? path.resolve(init.output) : "";
  const patterns: string[] = ([] as string[]).concat(init.input);

  // Watch the folders the globs start from. Passing globs to chokidar stopped
  // working in chokidar 4; folders work in every version.
  const bases = [...new Set(fg.generateTasks(patterns).map((t: any) => t.base || "."))];
  let matched = new Set(fg.sync(patterns, { dot: true, absolute: true }));
  const refreshMatched = () => { matched = new Set(fg.sync(patterns, { dot: true, absolute: true })); };

  const watcher = chokidar.watch(bases, {
    ignoreInitial: true,
    persistent: true,
    ignored: (p: string) =>
      /(^|[\/\\])(node_modules|\.git)([\/\\]|$)/.test(p) ||
      path.resolve(p) === outputAbs ||
      path.resolve(p) === outputAbs + ".tmp" ||
      /\.css$/.test(p),
  });

  // Editors often write a file several times in a row: wait 50 ms, then
  // rebuild once for everything that changed.
  const pending = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = (file: string) => {
    pending.add(file);
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const changed = [...pending];
      pending.clear();
      for (const f of changed) {
        fileCache.delete(f);
        if (init["--file"] || init["--module"]) await createCSSFileByFile(f, true);
      }
      if (init.output) await globalCSSCompiler();
      console.log("AliasCSS updated:", changed.map((f) => path.relative(".", f)).join(", "));
    }, 50);
  };

  watcher
    .on("change", (p: string) => {
      const file = path.resolve(p);
      if (matched.has(file)) schedule(file);
    })
    .on("add", (p: string) => {          // new files are compiled right away (before: only logged)
      refreshMatched();
      const file = path.resolve(p);
      if (matched.has(file)) schedule(file);
    })
    .on("unlink", (p: string) => {       // deleted files' CSS is removed (before: kept until restart)
      const file = path.resolve(p);
      if (matched.has(file)) {
        refreshMatched();
        schedule(file);
      }
    })
    .on("ready", () => console.log("AliasCSS is watching", bases.join(", ")))
    .on("error", (error: unknown) => console.error("AliasCSS watcher error:", error));

  return watcher;
}