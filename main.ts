const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inputName = fs.readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (!inputName) throw new Error('No .in file found');
let input = fs.readFileSync(path.join(inputDir, inputName), 'utf8');
if (input.charCodeAt(0) === 0xFEFF) input = input.slice(1);

function parseFields(line) {
  if (line.indexOf('"') < 0) return line.split(',');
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

function isInteger(text) {
  let i = 0;
  if (text.charCodeAt(0) === 45) i = 1;
  if (i === text.length) return false;
  for (; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 48 || code > 57) return false;
  }
  return true;
}

function jsonAscii(value) {
  let result = '"';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 34) result += '\\"';
    else if (code === 92) result += '\\\\';
    else if (code === 8) result += '\\b';
    else if (code === 12) result += '\\f';
    else if (code === 10) result += '\\n';
    else if (code === 13) result += '\\r';
    else if (code === 9) result += '\\t';
    else if (code < 32 || code > 127) result += '\\u' + code.toString(16).padStart(4, '0');
    else result += value[i];
  }
  return result + '"';
}

const lines = input.split('\n');
const groups = new Map();
for (let i = 1; i < lines.length; i++) {
  let line = lines[i];
  if (line.length === 0) continue;
  if (line.charCodeAt(line.length - 1) === 13) line = line.slice(0, -1);
  if (line.length === 0) continue;
  const fields = parseFields(line);
  if (!fields || fields.length !== 3 || fields[1].length === 0 || !isInteger(fields[2])) continue;
  const value = Number(fields[2]);
  const current = groups.get(fields[1]);
  if (current) {
    current.count++;
    current.sum += value;
  } else {
    groups.set(fields[1], { count: 1, sum: value });
  }
}

const keys = Array.from(groups.keys()).sort((a, b) =>
  Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'))
);
const output = keys.map((group) => {
  const item = groups.get(group);
  return '{"group":' + jsonAscii(group) + ',"count":' + item.count + ',"sum":' + item.sum + '}';
}).join('\n');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, inputName.slice(0, -3) + '.out'), output ? output + '\n' : '');
