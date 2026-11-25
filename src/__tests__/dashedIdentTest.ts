import {describe, test, expect} from '@jest/globals';
import compileDashedIdent from '../compilers/dashedIdent.js';
import {createCompilerObj, extractProperty} from "../utils/createCompilerObj.js";
import cssProps from '../css-properties-all.js';
import cssCustomCompilers from "../custom-css-compilers.js";
import getPropertyAndValue from '../returnPropertyAndValue.js'
import config from "../config.js";

const [staticClassNames, compilerObj] = createCompilerObj({...cssCustomCompilers, ...cssProps}, config.globalValues);
const pv = (c: string) => getPropertyAndValue(c, compilerObj, staticClassNames, {}, extractProperty);

describe('Dashed-ident properties (anchor-name, timelines, position-try)', () => {
    test('a bare word becomes a --name', () => {
        expect(compileDashedIdent('anchor-name', '-menu')).toBe('--menu');
        expect(compileDashedIdent('position-anchor', '-x-menu')).toBe('--x-menu');
    });
    test('names already written with dashes are not doubled', () => {
        expect(compileDashedIdent('anchor-name', '--menu')).toBe('--menu');
        expect(compileDashedIdent('anchor-name', '---menu')).toBe('--menu');
    });
    test('__ separates names', () => {
        expect(compileDashedIdent('timeline-scope', '-a__b')).toBe('--a, --b');
    });
    test('keywords stay keywords', () => {
        expect(compileDashedIdent('position-anchor', '-auto')).toBe('auto');
        expect(compileDashedIdent('timeline-scope', '-all')).toBe('all');
        expect(compileDashedIdent('anchor-name', '-inherit')).toBe('inherit');
    });
    test('function form: names are not wrapped in var()', () => {
        expect(compileDashedIdent('anchor-name', '(--a,--b)')).toBe('--a, --b');
        expect(compileDashedIdent('scroll-timeline', '(--hero_y)')).toBe('--hero y');
        expect(compileDashedIdent('view-timeline', '(--card_block_auto_20%)')).toBe('--card block auto 20%');
        expect(compileDashedIdent('position-try-fallbacks', '(--below,flip-block)')).toBe('--below, flip-block');
        expect(compileDashedIdent('animation-timeline', '(scroll(root_block))')).toBe('scroll(root block)');
    });
    test('keep-mode properties never add dashes', () => {
        expect(compileDashedIdent('position-try-fallbacks', '-flip-block')).toBe('flip-block');
        expect(compileDashedIdent('font-palette', '-dark')).toBe('dark');
    });
    test('explicit variables are left to the variable handling', () => {
        expect(compileDashedIdent('anchor-name', '--var--x')).toBeNull();
        expect(compileDashedIdent('anchor-name', '--x:--y')).toBeNull();
        expect(compileDashedIdent('width', '-10px')).toBeNull();
    });
    test('wired into getPropertyAndValue', () => {
        expect(pv('anchor-name-menu')).toBe('anchor-name:--menu');
        expect(pv('anchor-name--menu')).toBe('anchor-name:--menu');
        expect(pv('position-anchor-auto')).toBe('position-anchor:auto');
        expect(pv('scroll-timeline(--hero_y)')).toBe('scroll-timeline:--hero y');
        expect(pv('anchor-name--var--x')).toBe('anchor-name: var(--x)');
    });
});
