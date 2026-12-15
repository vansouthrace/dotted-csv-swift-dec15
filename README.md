# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/vansouthrace/dotted-csv-swift-dec15/rank.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/vansouthrace/dotted-csv-swift-dec15/reward.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flattens a JSON array of nested objects into dotted-key CSV: one
`JSON.parse`, a single recursive walk that interns column names in a
prototype-free object and stores sparse per-row cells already CSV-escaped,
one default-order sort of the column names, then a single joined write.
Arrays stay as compact JSON cells; null and missing fields are empty;
quoting follows RFC 4180 with LF line endings. Sparse rows in wide tables
skip the full-width fill: their few cells are sorted by column position
and the gaps are emitted as comma runs.

`main.ts` reads the only `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`)
and writes the matching `.out` file to `/output` (or `$MAKEFUN_OUTPUT_DIR`).
Node 22 standard library only.
