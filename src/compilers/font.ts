export default function font(font: string, custom: { [key: string]: { [key: string]: string } }): string {
  font = font.replace(/^[-_]/, '');
  
  let holder = '';

  font.split(/__/).forEach((e) => {
    // CSS variable, with an optional fallback family: --x-font  /  --x-font:Segoe_UI
    // (before, "--x-font" became a font *named* --x-font: valid CSS, so nothing warned)
    const v = e.match(/^(--[a-zA-Z][\w-]*)(?::(.+))?$/);
    if (v) {
      holder += `var(${v[1]}${v[2] ? ',' + family(v[2], custom) : ''}), `;
      return;
    }
    holder += family(e, custom) + ', ';
  });

  return holder.replace(/,[\s]$/, '');
}

// One family: a custom font alias, "Quoted Name" when it has spaces (_), or as written
function family(e: string, custom: { [key: string]: { [key: string]: string } }): string {
  if (custom.hasOwnProperty('font') && typeof custom.font === 'object' && custom.font.hasOwnProperty(e)) {
    return custom.font[e];
  }
  if (e.search(/_/) !== -1) return '"' + e.replace(/_/g, ' ') + '"';
  return e;
}
/*
export default function font(font: string, custom: { [key: string]: { [key: string]: string } }): string {
  font = font.replace(/^[-_]/, '');
  
  let holder = '';

  font.split(/__/).forEach((e) => {
    if (custom.hasOwnProperty('font') && typeof custom.font === 'object') {
    if (custom.font.hasOwnProperty(e)){
        holder+= custom.font[e]+ ', ';
         return;
    }
  }
   if (e.search(/_/) !== -1) {
      holder += '"' + e.replace(/_/g, ' ') + '", ';
    } else {
      holder += e + ', ';
    }
  });

  return holder.replace(/,[\s]$/, '');
}
  */