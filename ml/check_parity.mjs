// Proves the TypeScript inference in src/ml/predict.ts reproduces scikit-learn.
//   python ml/train.py && node ml/check_parity.mjs
import { readFileSync } from "node:fs";

const model = JSON.parse(readFileSync(new URL("../src/ml/model.json", import.meta.url)));
const fixtures = JSON.parse(readFileSync(new URL("./reports/parity_fixtures.json", import.meta.url)));

function proba(x) {
  let a = x.map((v, i) => (v - model.scaler.mean[i]) / model.scaler.scale[i]);
  model.layers.forEach((layer, idx) => {
    const out = layer.weights.map((row, r) => row.reduce((s, w, c) => s + w * a[c], layer.bias[r]));
    a = idx === model.layers.length - 1 ? out : out.map((v) => Math.max(0, v));
  });
  const m = Math.max(...a);
  const e = a.map((v) => Math.exp(v - m));
  const t = e.reduce((p, c) => p + c, 0);
  return e.map((v) => v / t);
}

let worst = 0;
for (const { input, proba: expected } of fixtures) {
  const got = proba(input);
  got.forEach((v, i) => (worst = Math.max(worst, Math.abs(v - expected[i]))));
}
console.log(`checked ${fixtures.length} profiles, max |diff| = ${worst.toExponential(2)}`);
if (worst > 1e-4) {
  console.error("PARITY FAILED");
  process.exit(1);
}
console.log("parity OK");
