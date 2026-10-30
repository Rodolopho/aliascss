import {describe, test, expect} from '@jest/globals';

import media, {createRegexForMedia} from '../../prefix/responsive.js'

describe("Media Test Create media Regex",()=>{
    test("Create Media Regex",()=>{
         expect(createRegexForMedia(media.target)).toEqual(
/^(@forced-color-active|@starting-style|@hover-capable|@container-xxl|@motion-reduce|@resolution-lg|@resolution-xl|@contrast-more|@container-xs|@container-sm|@container-md|@container-lg|@container-xl|@short-height|@data-reduce|@standalone|@components|@landscape|@utilities|@portrait|@browser|@print|@mouse|@touch|@light|@theme|@reset|@comps|@utils|print|@dark|light|@base|@fca|@xsh|@xxl|dark|@p3|@xs|@sm|@md|@lg|@xl|xxl|@rs|@ss|xs|sm|md|lg|xl)(?=[-_\[])/
)
    })
})