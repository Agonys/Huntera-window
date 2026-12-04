// Also injected into the fake game page: no imports, only function declarations.

function normalize(text) {
  return text
    .replace(/\d{2}:\d{2}:\d{2}/g, 'HH:MM:SS')
    .replace(/\d{4}-\d{2}-\d{2}/g, 'YYYY-MM-DD')
    .replace(/blob:https:[^"\\)&]+/g, 'blob:URL')
    .replace(/Version \d+\.\d+\.\d+/g, 'Version X.Y.Z');
}

// Attribute order and empty classes don't matter.
function tidyTag(tag) {
  const [, name, attributes] = tag.match(/^<([\w-]+)([^]*?)>$/);
  const list = [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, key, value]) => [key, key === 'class' ? value.trim() : value])
    .filter(([key, value]) => key !== 'class' || value)
    .map(([key, value]) => ` ${key}="${value}"`);
  return `<${name}${list.sort().join('')}>`;
}

function tidy(value) {
  return typeof value === 'string' ? value.replace(/<[\w-]+(?:\s+[\w-]+="[^"]*")+>/g, tidyTag) : value;
}

function flatten(value, prefix = '', out = {}) {
  if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) flatten(child, `${prefix}/${key}`, out);
  else out[prefix] = tidy(value);
  return out;
}

function getChangedKeys(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((key) => before[key] !== after[key]);
}

/** The expected value is already normalized, like everything in golden.json. */
function isExpected(value, expected) {
  const normalized = JSON.parse(normalize(JSON.stringify(value) ?? 'null'));
  return !getChangedKeys(flatten(expected), flatten(normalized)).length;
}

if (typeof module !== 'undefined') module.exports = { normalize, flatten, getChangedKeys, isExpected };
