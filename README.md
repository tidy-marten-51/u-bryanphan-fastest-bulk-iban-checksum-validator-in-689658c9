# u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tidy-marten-51/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tidy-marten-51/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A bulk IBAN checksum validator in one Node file (`main.ts`). It makes
a single pass over the input bytes: spaces are skipped and `a-z`
upper-cased as they arrive, the body characters (from the fifth on)
accumulate the ISO 13616 mod-97 remainder incrementally — reduced
only once it passes 10^7, so most bytes cost one multiply-add and no
division — and the head (country code plus check digits, six decimal
digits once letters expand to 10–35) is folded in at the end of each
line as `(bodyRem * 10^6 + head) % 97 === 1`. No BigInt, no regular
expressions, no per-line strings; answers are written byte by byte
into one preallocated buffer. It reads `/input/<id>.in` (or
`MAKEFUN_INPUT_DIR`) and writes `/output/<id>.out` (or
`MAKEFUN_OUTPUT_DIR`), one `<CC> VALID` / `<CC> INVALID` line per
input line, `XX` when either leading character is not an ASCII
letter.

## Run it

```sh
node main.ts   # validates /input/<id>.in into /output/<id>.out
```

## License

MIT — see `LICENSE`.
