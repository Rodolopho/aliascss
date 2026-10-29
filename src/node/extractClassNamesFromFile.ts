
import fs from 'fs';

type config={
    matchExtractorFunction:RegExp|null,
    matchRegExp:RegExp,
    matchRegExpWithColon:RegExp,
    matchRegExpKeyFrame:RegExp,
    matchRegExpWithColonKeyFrame:RegExp
    useColon:boolean,
    useExtractorFunction:boolean,

    useCSSModule:boolean,
    matchCSSModuleFunction:RegExp|null,

    ignore?:string[],
}

// data-raw-css="…" or '…' (may span lines)
const RAW_CSS = /data-raw-css=(["'])([\s\S]*?)\1/g;

// Attribute values in source files keep their HTML entities: decode the common ones,
// otherwise data-raw-css="content:&quot;x&quot;" ends up as &quot; in the CSS file.
const ENTITIES: { [k: string]: string } = { '&quot;': '"', '&#34;': '"', '&#39;': "'", '&apos;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };
const decodeEntities = (s: string) => s.replace(/&(?:quot|#34|#39|apos|lt|gt|amp);/g, (m) => ENTITIES[m]);

// Every match of `re` in `text`, using a global copy (the config regexes have no "g" flag)
function allMatches(text: string, re: RegExp): RegExpExecArray[] {
    const flags = re.flags.includes('g') ? re.flags : re.flags + 'g';
    return [...text.matchAll(new RegExp(re.source, flags))];
}

const words = (value: string) => value.trim().split(/\s+/).filter(Boolean);

export default function extractClassNamesFromFile(file:string,config:config):[string[],{[key:string]:string},{[key:string]:string},string]{
    const data = fs.readFileSync(file, 'utf-8');

    // Sets: indexOf on arrays made this O(n²) on large files.
    // Also: `config.ignore?.indexOf(e) === -1` is false when ignore is undefined,
    // which silently dropped every class. A missing list now means "ignore nothing".
    const ignore = new Set(config.ignore || []);
    const classes = new Set<string>();
    const addClasses = (value: string) => {
        for (const e of words(value)) if (!ignore.has(e)) classes.add(e);
    };

    const groups :{[key:string]:string}= {};
    const keyframes:{[key:string]:string}= {};
    let rawCSSStatement='';

    const matchExtractorFunction=config.useExtractorFunction?config.matchExtractorFunction:null;
    const matchCSSModuleFunction=config.useCSSModule?config.matchCSSModuleFunction:null;
    const matchRegExp=config.useColon?config.matchRegExpWithColon:config.matchRegExp;
    const matchRegExpKeyFrame=config.useColon?config.matchRegExpWithColonKeyFrame:config.matchRegExpKeyFrame;

    // 0. data-raw-css="…"
    for (const m of data.matchAll(RAW_CSS)) {
        if (m[2]) rawCSSStatement += decodeEntities(m[2]) + '\n';
    }

    // 1 - i. Extractor function, e.g. String`…`
    if (matchExtractorFunction) {
        for (const m of allMatches(data, matchExtractorFunction)) {
            if (m[2]) addClasses(m[2]);
        }
    }

    // 1 - ii. CSS modules
    if (matchCSSModuleFunction) {
        for (const m of allMatches(data, matchCSSModuleFunction)) {
            if (!m[1]) continue;
            const name = 'module=' + m[1].replace(/[\s]/g,'\\ ').replace(/([.%=\]\[@~:*#\(\)\/^])/g,'\\$1');
            groups[name] = words(m[1]).join(' ');
        }
    }

    // 2. keyframes-name="…"
    for (const m of allMatches(data, matchRegExpKeyFrame)) {
        if (!/^keyframes[:_-]/.test(m[1])) continue;
        const name = m[1].replace(/^keyframes[:_-]/, '');
        if (!name) continue;
        const value = words(m[2]).join(' ');
        keyframes[name] = keyframes.hasOwnProperty(name) ? keyframes[name] + ' ' + value : value;
    }

    // 3. class / className / class:group attributes
    for (const m of allMatches(data, matchRegExp)) {
        // Skip matches inside a longer attribute name: data-class-name="…" or myclass="…"
        const before = m.index ? data[m.index - 1] : '';
        if (before && /[\w-]/.test(before)) continue;
        const attr = m[1];
        if (/^(class|className)$/.test(attr)) {
            addClasses(m[2]);
        } else if (/^class[:_-]/.test(attr)) {          // anchored: data-class-x is not a group
            let group = attr.replace(/^class[:_-]/, '');
            let classExtracted = m[2];
            const scope = group.match(/\[(.)+\]/);
            if (scope) {
                group = group.replace(scope[0], '');
                const prefix = scope[0].replace(/^\[/, '').replace(/\]$/, '');
                classExtracted = words(classExtracted).map(e => prefix + (/^[_-]/.test(e) ? '' : '-') + e).join(' ');
            }
            if (group && classExtracted.trim()) {
                const value = words(classExtracted).join(' ');
                groups[group] = groups.hasOwnProperty(group) ? groups[group] + ' ' + value : value;
            }
        }
    }

    return [[...classes], groups, keyframes, rawCSSStatement];
}
/*
import fs from 'fs';

type config={
    matchExtractorFunction:RegExp|null,
    matchRegExp:RegExp,
    matchRegExpWithColon:RegExp,
    matchRegExpKeyFrame:RegExp,
    matchRegExpWithColonKeyFrame:RegExp
    useColon:boolean,
    useExtractorFunction:boolean,

    useCSSModule:boolean,
    matchCSSModuleFunction:RegExp|null,

    ignore?:string[],
}

export default function extractClassNamesFromFile(file:string,config:config):[string[],{[key:string]:string},{[key:string]:string},string]{
        const data = fs.readFileSync(file, 'utf-8');
        const classList:string[] = [];
        const groups :{[key:string]:string}= {};
        const keyframes:{[key:string]:string}= {};
        let rawCSSStatement='';

        const matchExtractorFunction=config.useExtractorFunction?config.matchExtractorFunction:null;

        const matchCSSModuleFunction=config.useCSSModule?config.matchCSSModuleFunction:null;

        const matchRegExp=config.useColon?config.matchRegExpWithColon:config.matchRegExp;
        const matchRegExpKeyFrame=config.useColon?config.matchRegExpWithColonKeyFrame:config.matchRegExpKeyFrame;
        const matchRegExpRawCSSStatement=/data-raw-css=(["'])([\s\S]*?)\1/; // data-raw-css=(["'])(.*?)\1/s


     // 0. data-raw-css=
     if(data.match(matchRegExpRawCSSStatement)){
        const matchesRawCSS=data.match(new RegExp(matchRegExpRawCSSStatement,"g"));
        if(matchesRawCSS){
                  matchesRawCSS.forEach((each)=>{
                    const extraction=each.match(matchRegExpRawCSSStatement);
                    if(extraction && extraction[2]){
                        rawCSSStatement+=extraction[2]+'\n';
                    }
                  })
                }

     }  
    
    // 1 - i. Extract from Extractor function
    if(config.useExtractorFunction && matchExtractorFunction){
        const matchesEF=data.match(new RegExp(matchExtractorFunction,"g"))
                if(matchesEF){
                  matchesEF.forEach((each)=>{
                    const extraction=each.match(matchExtractorFunction);
                    if(extraction && extraction[2]){
                      extraction[2].trim().replace(/[\s]+/," ").split(/\s+/).forEach((e) => {
                                if (config.ignore?.indexOf(e) === -1 && classList.indexOf(e) === -1) {
                                    classList.push(e);
                                }
                            });

                    }
                  })
                }
        }
        // 1 -ii. CSS-Module 
        if(config.useCSSModule && matchCSSModuleFunction){
        const matchesEF=data.match(new RegExp(matchCSSModuleFunction,"g"))
                if(matchesEF){
                  matchesEF.forEach((each)=>{
                    const extraction=each.match(matchCSSModuleFunction);
                    if(extraction && extraction[1]){
                        groups[`module=${extraction[1].replace(/[\s]/g,'\\ ').replace(/([.%=\]\[@~:*#\(\)\/^])/g,'\\$1')}`]=extraction[1].trim().replace(/[\s]+/," ")

                    }
                  })
                }
        }
    // 2. Extract KeyFrames
    const matchesKF= data.match(new RegExp(matchRegExpKeyFrame,"g"));
        if(matchesKF){
            
        matchesKF.forEach((match) => {
            const extraction = match.match(matchRegExpKeyFrame);
            if(!extraction) return;

            // case one if its just keyframes
            if(extraction[1].match(/keyframes[:_-]/)){
                const name=extraction[1].replace(/keyframes[:_-]/,'');
                if (name) {
                    // if name already exists
                    // if (names.hasOwnProperty(name) && names[name] === extraction[2]) {
                    if (keyframes.hasOwnProperty(name)){
                       keyframes[name] = keyframes[name] +" "+ extraction[2].trim().replace(/[\s]+/," ");
                    }
                    else {
                        // new name
                        keyframes[name] = extraction[2].trim().replace(/[\s]+/," ");
                          }

                  }
                  }
                }) 
            }   
        
    // 3 .Extract from  class|className|group  attribute
        const matches=data.match(new RegExp(matchRegExp,"g"));
         
        if(matches?.length){
            matches.forEach(toEach=>{
                const each=toEach.match(matchRegExp);
                if(!each) return;
                if(each[1].match(/^(class|className)$/)){
                    each[2].split(/\s+/).forEach(e=>{
                        
                        if(config.ignore?.indexOf(e)===-1 && classList.indexOf(e)===-1){
                            classList.push(e);
                        }
                    })

                }else if(each[1].match(/class[:_-]/)){
                    // Group 
                    let group=each[1].replace(/class[:_-]/,'');
                    let classExtracted=each[2];
                    const match=group.match(/\[(.)+\]/);
                    if(match){
                        // console.log(match);
                        group=group.replace(match[0],'');
                        classExtracted=classExtracted.trim().split(/\s+/).map(e=>match[0].replace(/^\[/,'').replace(/\]$/,'')+(/^[_-]/.test(e)?'':'-')+e).join(" "); 
                    }

                    if(group && classExtracted){
                        if(groups.hasOwnProperty(group)){
                            groups[group] = groups[group] +" "+ classExtracted;
                        }else{
                            groups[group] = classExtracted.trim().replace(/[\s]+/," ");
                        }
                    }
                }  
            })
           
        }
        // ?.join(' ')
        // .replace(/class(Name)?=/g,'')
        // .replace(/["']/g,'')
        // .split(/\s+/) 
        

    // extract from keyframes
    return [classList,groups,keyframes,rawCSSStatement]
}
    */
