# Fast CSV Filter and Aggregator

Reads the test CSV, skips invalid rows, and writes one compact JSON count and sum per group in Unicode code point order.

Run with Node.js 22: `node main.ts`. The program reads the `.in` file from `MAKEFUN_INPUT_DIR` (default `/input`) and writes the matching `.out` file to `MAKEFUN_OUTPUT_DIR` (default `/output`).
