

import themeComponents from "./x-theme.js";
import navContent from "./x-navs.js";
import tableComponents from "./x-table.js";
import components from "./x-extras.js";
import formComponents from "./x-form-components.js";
import moreComponents from "./x-comps.js";
import layout from "./x-layout-components.js";
import menuComponents from "./x-menu.js";
import absoluteComponents from "./x-helper-components.js";
import xRowCol from "./x-row-col.js";
const xComponents={
    ...components,
    ...formComponents,
    ...moreComponents,
    ...navContent,
    ...themeComponents,
    ...tableComponents,
    ...layout,
    ...menuComponents,
    ...absoluteComponents,
    ...xRowCol
}
export default xComponents