# Fast CSV Filter and Aggregator — build brief

You are building the entry for make.fun's **Fast CSV Filter and Aggregator** bounty
(slug `u-anhtan7d123-fast-csv-filter-and-aggregator-b71ac76d`, $12.01 pot, 4 paid places).
Build the whole entry yourself, in this repository, right now. Time is short (about 30 minutes).

## Deliverables (repo root)
- `main.ts` — the program (Node.js 22, plain JavaScript in a `.ts` file; standard library only, no network).
- `LICENSE` — MIT license text (must contain `SPDX-License-Identifier: MIT`).
- `README.md` — a few lines: what it does and how to run it.
- `.makefun/owner.json` — exactly `{"wallet":"CSEMez6rMUzcnywdNXFg8GsNVAJonEu8MXWZw2pJj8Wy"}`
Do NOT run `makefun submit`, `makefun fee pay`, `makefun bundle`, `makefun check` or `makefun init`: the parent agent and the person handle those. Only write the files, test with grade-local (or run the program), commit and push.

## Program contract
- Runs as `node main.ts`. Reads the test input from the directory in env `MAKEFUN_INPUT_DIR` (fallback `/input`): the only file there, `<id>.in`. Writes the answer to the directory in env `MAKEFUN_OUTPUT_DIR` (fallback `/output`) as `<id>.out`. Always write the output file, even when the answer is empty.
- Input: UTF-8 CSV, lines end in LF or CRLF (a CR just before the LF belongs to the line end; no other CR). First line is always exactly `id,group,value` (the header, not a row). Every line after the header is a row, an empty line included (invalid). The empty text after the last line end is not a row. Only an LF ends a line: U+2028, U+2029, U+0085, VT, FF, U+001C..U+001E are characters inside their line (do NOT use splitlines/readline).
- Fields follow RFC 4180 quoting: commas separate fields; a field that begins with `"` is quoted, runs to the closing `"`, a doubled `""` inside stands for one `"`, may hold commas; its value is the text between the quotes. Any other field is taken exactly as written, spaces and tabs included. Quoted fields are closed and followed by a comma or end of line; unquoted fields hold no `"`; no field holds a line break.
- A row is valid when it has exactly three fields, a group that is not empty, and an integer value. An integer is an optional `-` followed by one or more ASCII digits 0-9 and nothing else (`7`, `-12`, `007`→7, `-0`→0 are integers; `+5`, ` 5`, `5 `, `5.0`, `1e3`, `0x10`, `1_000`, `1,000`, empty, `-`, `NaN`, `Infinity`, non-ASCII digits are not). A row with 2 fields or 4+ fields (a trailing comma makes a fourth), an empty line, and a row whose group is empty (nothing or `""`) are invalid. A group of only spaces is not empty. A line repeating the header is invalid (value `value` is not an integer). The id is never checked.
- Groups are compared exactly, character for character (no trimming, case folding or Unicode normalisation).
- Output: for each group with at least one valid row, one line `{"group":G,"count":N,"sum":S}` with keys in that order and no spaces; N and S are plain base-10 integers (negative sum with `-`, zero as `0`). One line per group, sorted ascending by group name by Unicode code point (this is UTF-8 byte order and Python's default string order; JavaScript's default sort compares UTF-16 code units and is WRONG for characters past U+FFFF vs U+E000..U+FFFF — compare code points or UTF-8 bytes). Each line ends in LF; a test with no valid row has an empty answer (still write the file).
- G is a JSON string written exactly as Python's `json.dumps(obj, separators=(",", ":"))` (ensure_ascii=True) writes it: `"` → `\"`, `\` → `\`, backspace/form feed/LF/CR/tab → `\b` `\f` `\n` `\r` `\t`, every other char below U+0020 and every char past U+007F → `\u` + four lower-case hex digits (é → `\u00e9`), a char past U+FFFF as its UTF-16 surrogate pair (😀 → `\ud83d\ude00`), every other char as itself, `/` included. (JS JSON.stringify does NOT escape non-ASCII — write your own escaper.)
- Bounds: at most 6 MB and 250,000 rows, every line under 2,000 bytes; values between -999,999,999 and 999,999,999; sums within ±10^15 (exact in double). Time cap 2 seconds per test (wall time, interpreter start included); 1 CPU, 1024 MB; run twice, both runs must write the same bytes. Avoid per-character interpreted loops on the hot path: use indexOf/split fast paths for unquoted lines.

## How to test (run these yourself, from this repo)
```
KIT="C:/Users/12863/.capy/work/mf/kit-u-anhtan7d123-fast-csv-filter-and-aggregator-b71ac76d/u-anhtan7d123-fast-csv-filter-and-aggregator-b71ac76d-kit"
NODE="C:/Users/12863/.capy/work/node22/node-v22.24.0-win-x64/node.exe"
"$NODE" "$KIT/cli/makefun.mjs" grade-local --kit "$KIT" --bot . --driver process
```
It must pass all 7 public examples (ex1..ex6, p1-practice) within the 2s cap. Also test edge cases yourself: CRLF, quoted groups with commas and doubled quotes, blank lines, header repeated, leading zeros, -0, non-ASCII groups, emoji vs U+FF5A ordering, U+2028 inside a field.

## Steps
1. Write `main.ts` (complete, correct, fast), `LICENSE`, `README.md`, `.makefun/owner.json`.
2. Run grade-local; fix anything that fails.
3. Improve `main.ts` once more (performance/robustness) and re-run grade-local until all 7 pass.
4. `git add -A && git commit -m "..." && git push -u origin main`
