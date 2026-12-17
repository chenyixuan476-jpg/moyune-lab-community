# Contributing

Thanks for improving the MOYUNE lab engine. Keep each model small enough that a student can read the formula, the units, and the limits in one file.

## What belongs here

- New experiment models, tests, and corrections to existing models are welcome.
- Translations of assumptions and the README are welcome.
- Do not add dependencies. The engine stays on `decimal.js` and TypeScript only.
- Do not add paid services, network calls, API keys, or student data.
- Leave `LICENSE` as Apache-2.0.

## Add a lab module

1. Create `src/lab/engine/<subject>/<name>.ts`. Subjects already in the tree are `physics`, `chemistry`, `biology`, and `math`.
2. Export pure functions. Invalid input returns `null` or `{ ok: false, code: "..." }`. Never throw on bad input.
3. Export `<NAME>_ASSUMPTIONS`: an array of strings that states the formula, the units, and what the model cannot predict.
4. Use `parseDecimal` and `canonical` from `src/lab/engine/decimal.ts` for measured quantities. Use `src/lab/engine/units.ts` when the model converts or adds mass or volume. Do not copy a second table of unit factors.
5. Re-export the file from `src/index.ts`.
6. Add `src/lab/engine/<subject>/<name>.test.ts`. Tests use Node's built-in runner (`node:test` and `node:assert/strict`), not another framework. Cover one normal value, one boundary, and one invalid input.
7. Add a row to the module table in `README.md`, and a usage line if the function belongs in the public example. Do not edit the "Request to AI providers" section.

## Checks

```bash
npm install
npm run typecheck
npm test
```

`npm test` runs `node --test` with type stripping. GitHub Actions runs `npm ci`, `npm run typecheck`, and `npm test` on Node 22 and Node 24.

## 中文

新增实验模块时，把文件放在 `src/lab/engine/` 下对应的学科目录。导出计算公式，并导出 `*_ASSUMPTIONS`，写清公式、单位和不能外推的地方。无效输入返回 `null` 或 `{ ok: false }`，不要抛异常。用 Node 自带的 `node:test` 写测试，覆盖正常值、边界值和错误输入。在 `src/index.ts` 和 README 的模块表里登记。不要新增依赖，也不要修改「Request to AI providers」那一节。
