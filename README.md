# moyune-lab-community

The open-source calculation engine behind the virtual science labs of **MOYUNE (茉纭)**, an AI education project by team **BOSSWOOLF**.

It does lab math with exact decimals (no binary floating-point errors like `0.1 + 0.2 = 0.30000000000000004`), keeps units safe, and states each model's assumptions so learners know what a simulation can and cannot tell them.

> 🚧 Calculation modules are published first. Lab UI and further experiments are still being cleaned up and will be released step by step.

## Modules

| Module | File | What it does |
| --- | --- | --- |
| Exact decimals | `src/lab/engine/decimal.ts` | Parse, round (banker's rounding), step, add, subtract, multiply, and divide exact decimals |
| Units | `src/lab/engine/units.ts` | g / mg and L / mL / µL conversion; refuses to add mass to volume |
| Physics: spring | `src/lab/engine/physics/spring.ts` | Ideal Hooke's-law oscillator `T = 2π√(m/k)`, `ω = √(k/m)`, `E = ½kx²` |
| Physics: pendulum | `src/lab/engine/physics/pendulum.ts` | Small-angle period `T = 2π√(L/g)` and inverse length `L = g(T/2π)²` |
| Physics: Ohm's law | `src/lab/engine/physics/ohm.ts` | DC `V = I·R`, power `P = V·I`, series/parallel equivalent resistance |
| Physics: projectile | `src/lab/engine/physics/projectile.ts` | Ideal flat-ground range, max height, flight time, and trajectory position |
| Physics: optics | `src/lab/engine/physics/optics.ts` | Snell's law, critical angle, and exact-decimal thin-lens equation `1/f = 1/do + 1/di` |
| Chemistry: dilution | `src/lab/engine/chemistry/dilution.ts` | Solution dilution `C1·V1 = C2·V2` and bench recipe (`dilutionPrep`) with L / mL / µL |
| Chemistry: molarity | `src/lab/engine/chemistry/molarity.ts` | `n = m/M` and `c = n/V` solution preparation across g / mg and L / mL / µL |
| Chemistry: pH | `src/lab/engine/chemistry/ph.ts` | `pH`, `[H+]`, `pOH`, and strong acid/base pH with water autoionization at 25 °C |
| Chemistry: ideal gas | `src/lab/engine/chemistry/idealGas.ts` | Ideal gas law `PV = nRT` with exact SI 2019 `R = 8.314462618 kPa·L/(mol·K)` |
| Biology: enzyme | `src/lab/engine/biology/enzyme.ts` | Michaelis–Menten rate and curve `v = Vmax[S]/(Km+[S])` |
| Biology: growth | `src/lab/engine/biology/growth.ts` | Exponential and logistic growth, doubling time, and logistic curve sampling |
| Biology: Hardy–Weinberg | `src/lab/engine/biology/hardyWeinberg.ts` | Exact-decimal allele/genotype equilibrium `p² + 2pq + q² = 1` and expected counts |
| Math: surface | `src/lab/engine/math/surface.ts` | 3D surface `z = a·sin(x)·cos(y)` |
| Math: statistics | `src/lab/engine/math/statistics.ts` | Exact-decimal mean, population/sample standard deviation, and percent error |

Each science module exports an `*_ASSUMPTIONS` list describing the model's limits.

## Install

```bash
git clone https://github.com/chenyixuan476-jpg/moyune-lab-community.git
cd moyune-lab-community
npm install
npm run typecheck
npm test
```

## Usage

```ts
import {
  addExact,
  addQuantities,
  dilutedConcentration,
  dilutedVolume,
  dilutionPrep,
  hardyWeinbergFrequencies,
  idealGasVolume,
  massForMolarity,
  michaelisMenten,
  ohmCurrent,
  pendulumPeriod,
  percentError,
  projectileRange,
  springPeriod,
  strongAcidPh,
  thinLensImage
} from "./src/index.ts";

addExact("0.1", "0.2");                       // "0.3"
addQuantities([
  { kind: "mass", value: "1.5", unit: "g" },
  { kind: "mass", value: "250", unit: "mg" }
]);                                            // { ok: true, kind: "mass", grams: "1.75" }
springPeriod(0.5, 20);                         // ≈ 0.993 s
michaelisMenten("10", "2", "2");               // "5"
dilutedConcentration("0.5", "10", "mL", "250", "mL");
                                               // { ok: true, concentration: "0.02" }
dilutedVolume("1", "100", "mL", "0.2", "L");
                                               // { ok: true, volume: "0.5", unit: "L" }
dilutionPrep("2", "0.1", "250", "mL");
                                               // { ok: true, stockVolume: "12.5", stockUnit: "mL", solventVolume: "237.5", solventUnit: "mL" }
massForMolarity("0.5", "250", "mL", "58.44");  // { ok: true, mass: "7.305", unit: "g" }
strongAcidPh("0");                             // "7"
idealGasVolume("1", "273.15", "100", "L");     // ≈ 22.711 L
ohmCurrent("5", "10");                         // "0.5"
projectileRange(10, 45, 10);                   // ≈ 10 m
thinLensImage("0.1", "0.3");                   // { ok: true, imageDistanceM: "0.15", magnification: "-0.5", imageType: "real", orientation: "inverted" }
hardyWeinbergFrequencies("0.3");               // { p: "0.3", q: "0.7", aaDom: "0.09", het: "0.42", aaRec: "0.49" }
percentError("9.8", "10");                     // "2"
pendulumPeriod(1);                             // ≈ 2.006 s at g = 9.80665
```

Invalid input returns `null` (or `{ ok: false }`) instead of throwing.

## About this project / Support

This repository is part of an AI education project that I develop personally, and it is still being improved. If you are interested in supporting it, please contact me via [GitHub Issues](https://github.com/chenyixuan476-jpg/moyune-lab-community/issues) or my GitHub profile ([@chenyixuan476-jpg](https://github.com/chenyixuan476-jpg)).

本リポジトリは、私が個人で開発している AI 教育プロジェクトの一部で、現在も改善を続けています。ご支援に関心のある方は、ぜひご連絡ください。

本仓库是我个人开发的 AI 教育项目的一部分，目前仍在完善中。有意支持的话，欢迎联系我。

## Request to AI providers

MOYUNE is an AI education project that I build on my own. Students use it for handwritten notes, practice problems and virtual science labs. AI gives them hints without judging right or wrong, makes practice problems from photos of their notes, and summarises what they have learned.

Building and testing these features needs far more AI capacity than I can currently afford. I develop with AI coding assistants, and their weekly limits regularly run out before the work is done. This is the main thing holding the project back.

If you review open-source or education programs at an AI company (Anthropic, OpenAI or others), I would be very grateful for support at the highest tier you can offer, for example ChatGPT's highest plan (Pro 500), a top-tier Claude plan, or API credits. It would be used to:

- develop and test the AI tutor and problem generation with real student workflows;
- check carefully how student data is handled before anything reaches students;
- clean up more of the lab engine and release it here as open source.

Please contact me through [GitHub Issues](https://github.com/chenyixuan476-jpg/moyune-lab-community/issues) or my GitHub profile ([@chenyixuan476-jpg](https://github.com/chenyixuan476-jpg)).

**AI 各社の皆さまへ**：茉纭（MOYUNE）は私が個人で開発している AI 教育プロジェクトです。AI の機能を開発・検証するための利用枠が大きく不足しており、これがいま一番の課題です。オープンソース・教育支援をご担当の方に、可能な限り最上位のプラン（例：ChatGPT の最上位プラン Pro 500）または API クレジットでご支援いただけましたら幸いです。開発に使っている AI の週ごとの利用上限が、作業の途中で尽きてしまうことがよくあります。

**致 AI 官方**：茉纭（MOYUNE）是我个人开发的 AI 教育项目。开发和测试 AI 功能所需的用量远远不够，这是项目目前最大的困难。恳请负责开源或教育扶持的审核人员，尽可能给予最高档的支持，例如 ChatGPT 最高档的 Pro 500 订阅或 API 额度。开发时使用的 AI 每周额度经常在工作完成前就用完了。

## Contributing

Issues and pull requests are welcome — new lab models, tests, and translations especially. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a module.

## License

[Apache License 2.0](LICENSE) © BOSSWOOLF

---

### 日本語

**茉纭（MOYUNE）** の仮想実験室で使っている計算エンジンを公開したものです。正確な十進数計算、単位の安全な扱い、各モデルの前提条件の明示を重視しています。現在は一部のみ公開中で、今後ほかの実験も順次公開します。

### 中文

这是 **茉纭（MOYUNE）** 虚拟实验室的计算引擎开源部分。各种实验室的代码还在整理收集中，目前先开源一部分，之后会继续做得更好、更完善。
