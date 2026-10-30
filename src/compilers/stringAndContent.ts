export  function string(str: string, custom: { [key: string]: { [key: string]: string } }) {
    // return string as it is only changes __ to ,
  return str.replace(/^[-]/, '').replace(/__/g,', ');
}


export default function content(str: string) {
  // the value arrives with its leading "-" (content-_2022 -> "-_2022"): strip it first,
  // otherwise the entity check below never matched and _2022 became the text " 2022"
  str = str.replace(/^[-]/, '');

  // for CSS entities: _2022 -> "\2022", _2014_00a0 -> "\2014\00a0"
  if (str.match(/^_/)) {
    // return '"' + str.split("_").join(" \\").trim() + '"';
    return '"' + str.slice(1).split('_').map(c => '\\' + c).join('') + '"';
  }

  // raw functions pass through: attr(data-label), counter(item), counters(item,_"."), var(--x)
  if (/^[a-z-]+\(.*\)$/.test(str)) {
    return str.replace(/_/g, ' ');
  }

  // attr() or counter()
  const data = str.match(/^(attr|counter)?[-_]([\w-]+)/);
  if (data) {
    if (data[1] === 'attr') {
      return 'attr(' + data[2] + ')';
    }
    if (data[1] === 'counter') {
      return 'counter(' + data[2] + ')';
    }
  }

  // return plain string with quotes
  return '"' + str.replace(/[_]/g, ' ') + '"';
}
/*
export  function string(str: string, custom: { [key: string]: { [key: string]: string } }) {
    // return string as it is only changes __ to ,
  return str.replace(/^[-]/, '').replace(/__/g,', ');
}


export default function content(str: string) {
  // for CSS entities
  if (str.match(/^_/)) {
    // return '"' + str.split("_").join(" \\").trim() + '"';
    return '"' + str.slice(1).split('_').map(c => '\\' + c).join('') + '"';
  }

  str = str.replace(/^[-]/, '');

  // attr() or counter()
  const data = str.match(/^(attr|counter)?[-_]([\w-]+)/);
  if (data) {
    if (data[1] === 'attr') {
      return 'attr(' + data[2] + ')';
    }
    if (data[1] === 'counter') {
      return 'counter(' + data[2] + ')';
    }
  }

  // return plain string with quotes
  return '"' + str.replace(/[_]/g, ' ') + '"';
}
  */
