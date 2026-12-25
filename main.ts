const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inputName = fs.readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (!inputName) throw new Error('No .in file found');
const input = fs.readFileSync(path.join(inputDir, inputName), 'utf8');

function parseFields(line) {
  // Fast path for the overwhelmingly common unquoted row.
  if (line.indexOf('"') === -1) return line.split(',');
  const fields = [];
  let pos = 0;
  while (true) {
    if (line.charCodeAt(pos) === 34) {
      let end = pos + 1;
      let value = '';
      while (end < line.length) {
        const quote = line.indexOf('"', end);
        if (quote < 0) return null;
        value += line.slice(end, quote);
        if (line.charCodeAt(quote + 1) === 34) {
          value += '"';
          end = quote + 2;
        } else {
          pos = quote + 1;
          break;
        }
      }
      fields.push(value);
      if (pos === line.length) return fields;
      if (line.charCodeAt(pos) !== 44) return null;
      pos++;
    } else {
      const comma = line.indexOf(',', pos);
      if (comma < 0) {
        fields.push(line.slice(pos));
        return fields;
      }
      fields.push(line.slice(pos, comma));
      pos = comma + 1;
    }
    if (fields.length > 3) return fields;
  }
}

function jsonAscii(s) {
  let out = '"';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 34) out += '\\"';
    else if (c === 92) out += '\\\\';
    else if (c === 8) out += '\\b';
    else if (c === 12) out += '\\f';
    else if (c === 10) out += '\\n';
    else if (c === 13) out += '\\r';
    else if (c === 9) out += '\\t';
    else if (c < 32 || c > 127) out += '\\u' + c.toString(16).padStart(4, '0');
    else out += s[i];
  }
  return out + '"';
}

const lines = input.split('\n');
const groups = new Map();
for (let i = 1; i < lines.length; i++) {
  let line = lines[i];
  if (line.endsWith('\r')) line = line.slice(0, -1);
  if (line.length === 0) continue;
  const f = parseFields(line);
  if (!f || f.length !== 3 || f[1].length === 0 || !/^-?[0-9]+$/.test(f[2])) continue;
  const value = Number(f[2]);
  const prior = groups.get(f[1]);
  if (prior) { prior.count++; prior.sum += value; }
  else groups.set(f[1], { count: 1, sum: value });
}
const keys = Array.from(groups.keys()).sort((a, b) => {
  const aa = Buffer.from(a, 'utf8'), bb = Buffer.from(b, 'utf8');
  return Buffer.compare(aa, bb);
});
const output = keys.map((g) => {
  const v = groups.get(g);
  return '{"group":' + jsonAscii(g) + ',"count":' + v.count + ',"sum":' + v.sum + '}';
}).join('\n');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, inputName.slice(0, -3) + '.out'), output ? output + '\n' : '');
