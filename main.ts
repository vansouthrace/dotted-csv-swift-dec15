import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let inName = '';
for (const name of readdirSync(inDir)) {
  if (name.endsWith('.in')) { inName = name; break; }
}
const rows = JSON.parse(readFileSync(inDir + '/' + inName, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
function escapeField(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + (s.indexOf('"') === -1 ? s : s.replaceAll('"', '""')) + '"';
}

// Column interning: name -> discovery index, in a prototype-free object so
// keys like __proto__ and constructor behave as ordinary names.
const colIndex = Object.create(null);
const colNames = [];
const rowIdx = []; // per row: discovery indices of its cells
const rowVal = []; // per row: escaped cell strings, parallel to rowIdx

function walk(obj, prefix, idxs, vals) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const v = obj[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, prefix + key + '.', idxs, vals);
      continue;
    }
    const name = prefix + key;
    let idx = colIndex[name];
    if (idx === undefined) {
      idx = colNames.length;
      colIndex[name] = idx;
      colNames.push(name);
    }
    idxs.push(idx);
    if (v === null) vals.push('');
    else if (typeof v === 'string') vals.push(escapeField(v));
    else if (typeof v === 'object') vals.push(escapeField(JSON.stringify(v)));
    else vals.push(String(v)); // number or boolean: never needs quoting
  }
}

for (let r = 0; r < rows.length; r++) {
  const idxs = [];
  const vals = [];
  walk(rows[r], '', idxs, vals);
  rowIdx.push(idxs);
  rowVal.push(vals);
}

// Default JS string sort = UTF-16 code-unit order, as required.
const sorted = colNames.slice().sort();
const ncols = sorted.length;
const pos = new Array(ncols); // discovery index -> sorted position
const headerCells = new Array(ncols);
for (let i = 0; i < ncols; i++) {
  pos[colIndex[sorted[i]]] = i;
  headerCells[i] = escapeField(sorted[i]);
}

const lines = new Array(rows.length + 1);
lines[0] = headerCells.join(',');
for (let r = 0; r < rows.length; r++) {
  const idxs = rowIdx[r];
  const vals = rowVal[r];
  if (idxs.length * 16 < ncols) {
    // Sparse row in a wide table: sort its few cells by column position and
    // emit comma runs for the gaps instead of filling a full-width array.
    if (idxs.length === 0) { lines[r + 1] = ','.repeat(ncols - 1); continue; }
    const pairs = new Array(idxs.length);
    for (let j = 0; j < idxs.length; j++) pairs[j] = [pos[idxs[j]], vals[j]];
    pairs.sort((a, b) => a[0] - b[0]);
    let line = '';
    let cursor = 0; // columns emitted so far
    for (let j = 0; j < pairs.length; j++) {
      // Commas before this cell: its column index for the first cell, then
      // one separator plus one per empty column since the previous cell.
      line += ','.repeat(j === 0 ? pairs[j][0] : pairs[j][0] - cursor + 1) + pairs[j][1];
      cursor = pairs[j][0] + 1;
    }
    lines[r + 1] = line + ','.repeat(ncols - cursor);
  } else {
    const cells = new Array(ncols).fill('');
    for (let j = 0; j < idxs.length; j++) cells[pos[idxs[j]]] = vals[j];
    lines[r + 1] = cells.join(',');
  }
}

writeFileSync(outDir + '/' + inName.slice(0, -3) + '.out', lines.join('\n') + '\n');
