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
import { parseKeyframeStep, splitByCommaOutsideParens } from "../utils/helper.js";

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
    const input = fg.sync(init.input, { dot: true });
    input.forEach((file) => {
      createCSSFileByFile(file, true);
    });

    if (init.output) {
      await globalCSSCompiler();
    }
  } else {
    console.error("Please Provide input, output or set '--file' to true");
  }
}

export async function globalCSSCompiler() {
  const classList: string[] = [];
  if (init.globPattern && init.output) {
    fs.truncateSync(init.output);

    let basePreamble = "";

    // 1. Layer declaration
    if (Array.isArray(init.layers) && init.layers.length > 0) {
      basePreamble += `@layer ${init.layers.join(", ")};\n\n  @layer reset{[hidden]:not([hidden="until-found"]){display:none!important}}\n\n`;
      init.initializedLayer = true;
    }

    // 2. Custom CSS statements & group statements
    if (init.rawCSS) {
      basePreamble += `/* Start :-----------ACSS:From aliasCSSConfig.statement------------------------*/\n${init.rawCSS}\n/* End :-----------ACSS aliasCSSConfig.statement----------------------------*/\n\n`;
    }
    if (init.customGroupStatement) {
      basePreamble += `/* Start :-----------ACSS:From aliasCSSConfig.group------------------------*/\n${init.customGroupStatement}\n/* End :-----------ACSS aliasCSSConfig.group----------------------------*/\n\n`;
    }

    if (basePreamble) {
      fs.writeFileSync(init.output, basePreamble, { flag: "a+" });
    }

    // 3. Process matched files
    const input = fg.sync(init.globPattern, { dot: true });
    input.forEach((file) => {
      const [gbContent] = compileFile(file, config, statementMaker, classList);
      try {
        fs.writeFileSync(
          init.output,
          `/* Start :-----------ACSS ${path.relative(".", file)}------------------------*/\n${gbContent}\n/* End :-----------ACSS ${path.relative(".", file)}----------------------------*/\n\n`,
          { flag: "a+" }
        );
        console.log("AliasCSS compiled", path.relative(".", file), "to main css file :" + init.output);
      } catch (error) {
        console.log('\x1b[31m', "Couldn't able to append/create to main css file :" + init.output);
        console.log(error);
      }
    });

    await postify(init.output, [postcssDiscardDuplicates], init.minify);
  } else {
    console.error("Please Provide input, output or set '--file' to true");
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

// export function keyframesStatement(name: string, timeLine: string, statementMaker: { make: (a: string, b?: string | null, c?: boolean) => string }) {
//   let kfStatement = "@keyframes " + name + "{\n";
//   const returnPnV = (e: string[]) => e.map((i) => statementMaker.make(i, null, true)).join(";");
//   const split = timeLine.split(/\s+/);
//   split.forEach((each: string) => {
//     try {
//       const [at, pNv] = each.replace(/\]\[/, "]-[").replace("-", "=").split("=");
//       kfStatement += ` ${at.replace("@", "").replace(/:/g, ",").replace(/,/g, "%,").replace(/[\[|\]]/g, "")}% {${returnPnV(
//         splitByCommaOutsideParens(pNv.replace(/^\[|\]$/g, ""))
//       )}}`;
//     } catch (error) {
//       console.error("Not a valid entry for AliasCSS keyframes processor : " + each, error);
//     }
//   });
//   return kfStatement + "\n}\n";
// }



export function keyframesStatement(name: string, timeLine: string, statementMaker: { make: (a: string, b?: string | null, c?: boolean) => string }) {
  const returnPnV = (e: string[]) => e.map((i) => statementMaker.make(i, null, true)).join(";");
  let steps = "";
  timeLine.trim().split(/\s+/).forEach((each) => {
    // @50[…]  @50-[…]  @50%[…]  @[0,25,50][…]  @50-o-0  @[0,25]-o-0
    const step = parseKeyframeStep(each);
    if (!step) {
      console.error("Not a valid entry for AliasCSS keyframes processor : " + each + " (expected @50-[…], @50-class or @[0,50]-class)");
      return;
    }
    steps += ` ${step.at} {${returnPnV(step.classes)}}`;
  });
  // no valid step: write nothing rather than an empty @keyframes
  return steps ? "@keyframes " + name + "{\n" + steps + "\n}\n" : "";
}
// export function keyframesStatement(name: string, timeLine: string, statementMaker: { make: (a: string, b?: string | null, c?: boolean) => string }) {
//   let kfStatement = "@keyframes " + name + "{\n";
//   const returnPnV = (e: string[]) => e.map((i) => statementMaker.make(i, null, true)).join(";");
//   const split = timeLine.trim().split(/\s+/);
//   split.forEach((each: string) => {
//     try {
//       // @0[…]  @0-[…]  @[0,25,50][…]  @[0,25,50]-[…]
//       const m = each.match(/^@(\[[\d,\s%]+\]|[\d.]+)-?(\[.*\])$/);
//       if (!m) throw new Error("expected @50[...] or @[0,50][...]");
//       const at = m[1].replace(/[\[\]\s%]/g, "");          // "0,25,50"
//       kfStatement += ` ${at.split(",").map((s) => s + "%").join(",")} {${returnPnV(
//         splitByCommaOutsideParens(m[2].replace(/^\[|\]$/g, ""))
//       )}}`;
//     } catch (error) {
//       console.error("Not a valid entry for AliasCSS keyframes processor : " + each, error);
//     }
//   });
//   return kfStatement + "\n}\n";
// }

export async function createCSSFileByFile(file: string, bool: boolean = false) {
  const [gbContent, content, module] = compileFile(file, config, statementMaker, init.classList);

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

export async function postify(file: string, plugin: any[], minify: boolean = false, sort: "mobile-first" | "desktop-first" = "mobile-first") {
  // Ensure the file exists before attempting to read/write
if (!fs.existsSync(file)) return;

try {
  const data = fs.readFileSync(file, "utf-8");
  const plugins = [...plugin, sortMediaQueries({ sort })];

  if (minify) {
    plugins.push(cssnano);
  }

  const result = await postcss(plugins).process(data, { from: undefined });
  fs.writeFileSync(file, result.css);
} catch (error) {
  console.error(`Failed to process CSS for ${file}:`, error);
}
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

export function watch(config: { [key: string]: any; input: string | string[] }) {
  main(config);
  const watcher = chokidar.watch(init.input, {
    ignored: "*.css",
    persistent: true,
  });

  const compileFile = async (file: any) => {
    console.log(`--processing file : ${file}`);
    await createCSSFileByFile(file, true);
    await globalCSSCompiler();
    console.log("Done! ");
  };

  const log = console.log.bind(console);
  watcher
    .on("add", (path) => log(`File ${path} has been added to watch`))
    .on("change", (path) => compileFile(path))
    .on("addDir", (path) => log(`Directory ${path} has been added`))
    .on("unlinkDir", (path) => log(`Directory ${path} has been removed`))
    .on("raw", (event, path, details) => {
      if (event === "created" && details.type === "file") {
        if (init.globPattern) {
          const files = fg.sync(init.globPattern, { absolute: true });
          if (files.indexOf(path) !== -1) watcher.add(path);
        } else {
          watcher.add(path);
        }
      }
    });
}