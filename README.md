# Fast CSV Filter and Aggregator

This program reads a CSV test file, ignores malformed rows, and reports the count and value sum for each non-empty group. Results use compact ASCII JSON and Unicode code point ordering.

Run with Node.js 22:

```sh
node main.ts
```

The input directory is selected with `MAKEFUN_INPUT_DIR` and defaults to `/input`. The matching output file is written under `MAKEFUN_OUTPUT_DIR`, which defaults to `/output`.
