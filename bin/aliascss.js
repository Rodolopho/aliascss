#!/usr/bin/env node
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
import main, { watch } from '../lib/node/compileFile.js';

// ---------------------------------------------------------------------------
// Usage:
//   aliascss <input-glob> <output.css> [--watch] [--file]
//   aliascss --config [--watch] [--module]
//   aliascss --version | --help
// ---------------------------------------------------------------------------

const KNOWN_FLAGS = ['--watch', '--file', '--config', '--module', '--version', '--help', '-v', '-h'];
const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith('-')));
const positional = args.filter(a => !a.startsWith('-'));   // flags can now go anywhere

// Exit with an error code so scripts and CI notice the failure
function fail(message) {
    console.error('AliasCSS: ' + message);
    process.exit(1);
}

function printHelp() {
    console.log(`Usage:
  aliascss <input-glob> <output.css> [--watch] [--file]
  aliascss --config [--watch] [--module]

Options:
  --config    read aliascss.config.js (or .mjs) from the current folder
  --module    use aliascss.config.mjs
  --watch     recompile when input files change
  --file      (with input/output) per-file output mode
  --version   print the version
  --help      show this help`);
}

// Warn about typos like --wacth instead of silently ignoring them
for (const f of flags) {
    if (!KNOWN_FLAGS.includes(f)) console.warn(`AliasCSS: unknown option "${f}" (see --help)`);
}

if (flags.has('--help') || flags.has('-h')) {
    printHelp();
    process.exit(0);
}

if (flags.has('--version') || flags.has('-v')) {
    // Read the real version instead of a hard-coded "@1.x.x"
    const pkgUrl = new URL('../package.json', import.meta.url);
    const { version } = JSON.parse(fs.readFileSync(pkgUrl, 'utf8'));
    console.log('aliascss ' + version);
    process.exit(0);
}

const isWatch = flags.has('--watch');
const isFile = flags.has('--file');
const isConfig = flags.has('--config');
const isModule = flags.has('--module');

// Create the output file (and its folders) if it doesn't exist yet
function ensureOutput(output) {
    const full = path.resolve(output);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
        fail(`output "${output}" is a folder; give a file name, e.g. ${path.join(output, 'aliascss.css')}`);
    }
    if (!fs.existsSync(full)) {
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.closeSync(fs.openSync(full, 'w'));   // close it: the old code leaked a file handle here
    }
}

function run(config) {
    if (isWatch) watch(config);
    else main(config);
}

if (isConfig) {
    // aliascss.config.mjs when --module is given, otherwise .js first, then .mjs
    const candidates = isModule ? ['aliascss.config.mjs'] : ['aliascss.config.js', 'aliascss.config.mjs'];
    const configFileName = candidates.find(name => fs.existsSync(path.resolve(name)));
    if (!configFileName) fail(`no ${candidates.join(' or ')} found in ${process.cwd()}`);

    // pathToFileURL: a plain absolute path fails in import() on Windows ("C:\…")
    let configFile;
    try {
        configFile = await import(pathToFileURL(path.resolve(configFileName)).href);
    } catch (error) {
        fail(`could not load ${configFileName}: ${error.message}`);
    }

    const config = configFile.default;
    if (!config || typeof config !== 'object') fail(`${configFileName} must have a default export (export default { … })`);
    if (!config.output || !config.output.location) fail(`set output.location in ${configFileName}`);
    if (!config.input) fail(`set input (a glob pattern) in ${configFileName}`);

    ensureOutput(config.output.location);
    run(config);
} else {
    const [input, output] = positional;
    if (!input || !output) {
        printHelp();
        fail('give an input glob and an output file, or use --config');
    }

    ensureOutput(output);
    console.log('AliasCSS is compiling…');
    run({
        input,
        output: {
            location: output,
            '--file': isFile,
        },
    });
}
/*
#!/usr/bin/env node
import path from 'path';
import fs from 'fs'
import  main,{watch} from "../lib/node/compileFile.js";
// import pkg from '../package.json' assert { type: "json" };


const argSupplied=process.argv;

//Version
if(argSupplied.indexOf('--version')!=-1){
    console.log( 'version' ,'@1.x.x');
     process.exit();
}
//Initialize args
const isWatch=argSupplied.indexOf('--watch')==-1?false:true;
const isFile=argSupplied.indexOf('--file')==-1?false:true;
const isConfigFile=argSupplied.indexOf('--config')==-1?false:true;
const isModule=argSupplied.indexOf('--module')==-1?false:true;
let configFileName='aliascss.config.js';

//Check if it has minimum required arguments
if(!isConfigFile && argSupplied.length<4){
    console.error("Insufficient argument Provided; Required at least [input] and [output] or --config flag");
    process.exit();
} 

//Just checking if there is config file
if(fs.existsSync(path.resolve('aliascss.config.js'))){
     configFileName='aliascss.config.js';
}else if(fs.existsSync(path.resolve('aliascss.config.mjs'))){
    configFileName='aliascss.config.mjs';
}
if(isModule){
    configFileName='aliascss.config.mjs';
}

if(isConfigFile && fs.existsSync(path.resolve(configFileName))){
    let configFile=await import(path.resolve(configFileName));
    // check if it has input and out file

    // create output file if not exist 
    if(configFile.default.hasOwnProperty('output') && configFile.default.output.location ){
        const output=configFile.default.output.location;
            if(!fs.existsSync(path.resolve(output))){
                fs.mkdirSync(path.dirname(output),{recursive:true});
                fs.closeSync(fs.openSync(output,'w'));
            }
    
        // check for input in config file
        if(!configFile.default.input){
            console.error('No Input to Process : Provide input (glob-pattern) in input property of aliascss.config.js');
            process.exit();
        }
        if(isWatch){
            watch(configFile.default)
        }else{
            main(configFile.default)
        }

 }else{
    console.error('Please check input/output property in aliascss.config.js ');
    process.exit();
}

}else if(isConfigFile){
    console.error('Make sure you have aliascss.config.js in your root directory');
    process.exit();
}else{
    let input=argSupplied[2];
    // console.log(argSupplied[2]);
    let output=argSupplied[3];

    if(!fs.existsSync(path.resolve(output))){
        fs.mkdirSync(path.dirname(output),{recursive:true});
        fs.openSync(output,'w');
    }

    if(fs.existsSync(path.resolve(output)) && input){

        let config={
            input:input,
            output:{
                location:output,
                '--file':isFile

        }}
        
        //Truncate File every time we bundle
        //fs.truncateSync(path.resolve( AliasCSS.output));
        
         console.log('AliasCSS is compiling............started')
         if(isWatch){
            watch(config)
        }else{
            main(config)
        }

    }else{
        console.error("Provide Valid Input or/and Output path");
        process.exit();
    }
}
//--------------------end of ifelse isConfigFile.......

*/

