const fs = require('node:fs');
const path = require('node:path');
const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inputName = fs.readdirSync(inputDir).find(n => n.endsWith('.in'));
if (!inputName) throw new Error('No .in file in ' + inputDir);
const raw = fs.readFileSync(path.join(inputDir, inputName), 'utf8');
const lines = raw.split('\n');
if (lines[lines.length - 1] === '') lines.pop();
const totals = new Map();
function fieldsOf(s) {
  if (!s.includes('"')) return s.split(',');
  const fields = [];
  let i = 0;
  while (true) {
    if (s[i] === '"') {
      let v = '', j = i + 1, closed = false;
      while (j < s.length) {
        if (s[j] === '"') {
          if (s[j + 1] === '"') { v += '"'; j += 2; }
          else { j++; closed = true; break; }
        } else v += s[j++];
      }
      if (!closed || (j < s.length && s[j] !== ',')) return null;
      fields.push(v);
      if (j === s.length) break;
      i = j + 1;
    } else {
      const j = s.indexOf(',', i);
      const end = j < 0 ? s.length : j;
      const v = s.slice(i, end);
      if (v.includes('"')) return null;
      fields.push(v);
      if (j < 0) break;
      i = j + 1;
    }
  }
  return fields;
}
for (let idx = 1; idx < lines.length; idx++) {
  let line = lines[idx];
  if (line.endsWith('\r')) line = line.slice(0, -1);
  const f = fieldsOf(line);
  if (!f || f.length !== 3 || f[1] === '' || !/^-?[0-9]+$/.test(f[2])) continue;
  const n = Number(f[2]);
  const prev = totals.get(f[1]);
  if (prev) { prev.count++; prev.sum += n; }
  else totals.set(f[1], { count: 1, sum: n });
}
function cpCompare(a, b) {
  const aa = Array.from(a, c => c.codePointAt(0)), bb = Array.from(b, c => c.codePointAt(0));
  for (let i = 0; i < Math.min(aa.length, bb.length); i++) if (aa[i] !== bb[i]) return aa[i] - bb[i];
  return aa.length - bb.length;
}
function quote(s) {
  let out = '"';
  for (const c of s) {
    const n = c.codePointAt(0);
    if (c === '"') out += '\\"';
    else if (c === '\\') out += '\\\\';
    else if (c === '\b') out += '\\b';
    else if (c === '\f') out += '\\f';
    else if (c === '\n') out += '\\n';
    else if (c === '\r') out += '\\r';
    else if (c === '\t') out += '\\t';
    else if (n < 32 || n > 127) {
      if (n <= 0xffff) out += '\\u' + n.toString(16).padStart(4, '0');
      else { const x = n - 0x10000; out += '\\u' + (0xd800 + (x >> 10)).toString(16) + '\\u' + (0xdc00 + (x & 1023)).toString(16); }
    } else out += c;
  }
  return out + '"';
}
const out = [...totals].sort((a, b) => cpCompare(a[0], b[0])).map(([g, x]) => `{"group":${quote(g)},"count":${x.count},"sum":${x.sum}}`).join('\n');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, inputName.slice(0, -3) + '.out'), out);
