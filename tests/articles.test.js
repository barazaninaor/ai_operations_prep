import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as E from "../src/engine.js";
import { classify, TERMS } from "../src/data.js";

const src = readFileSync(new URL("../src/articles.jsx", import.meta.url), "utf8");
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);
const day = (s) => E.date(s);

test("reconciliation example: the unexplained total is exactly the tax", () => {
  const bank = 5000 + 6000 + 4000 + 5085, books = 5000 + 6000 + 6000 + 3100;
  assert.equal(bank, 20085); assert.equal(books, 20100); assert.equal(books - bank, 60 * 0.25); assert.equal(5085 - 3100, 2000 - 15);
});
test("settlement examples", () => {
  assert.equal(new Date(day("30/11/2026")).getUTCDay(), 1);
  assert.equal(E.settlement("us", day("30/11/2026")).date, day("01/12/2026"));
  assert.equal(E.settlement("us", day("01/12/2026")).date, day("02/12/2026")); // Tuesday to Wednesday
  assert.equal(E.settlement("eu", day("01/12/2026")).date, day("03/12/2026")); // Tuesday to Thursday
});
test("returns example", () => {
  near(1.1 * 0.95 - 1, 0.045); near(20900 / 10000 - 1, 1.09);
  const f = (r) => -10000 - 11000 / (1 + r) ** (181 / 365) + 20900 / (1 + r) ** (364 / 365);
  let lo = -0.5, hi = 0.5; for (let i = 0; i < 99; i++) { const m = (lo + hi) / 2; f(m) > 0 ? (lo = m) : (hi = m); }
  assert.equal((lo * 100).toFixed(1), "-0.6"); assert.equal(((-100 / 15500) * 100).toFixed(1), "-0.6");
  near((1200 / 1000) * (900 / 1000) - 1, 0.08);
});
test("bond, tax and currency examples", () => {
  assert.equal((10000 * 0.06 * 60) / 360, 100); assert.equal((50000 * 0.04 * 90) / 360, 500); near(6.3 / 1.05, 6); near(0.25 * 8 + 0.75 * 4, 5);
  near(5000 * 1.085, 5425, 1e-6); near(5000 * 1.079, 5395, 1e-6); assert.equal((80 - 60) / 80, 0.25); assert.equal(60 / 200, 0.3);
});
test("the classification table agrees with the classifier", () => {
  for (const [n, c] of [["Physical Silver ETC", "סחורות"], ["Gold Miners ETF", "מניות"], ["High Yield Bond ETF", 'אג"ח'], ["BMW Finance 3% 2030", 'אג"ח'], ["Autocallable Note on S&P 500", "מוצר מובנה"], ["Growth Buyout Fund L.P.", "אלטרנטיבי"], ["CLO, Class AAA", 'אג"ח'], ["USD Money Market Fund", "לא ודאי"], ["Spot Bitcoin ETF", "אלטרנטיבי"], ["Corporate Bond ETF", 'אג"ח'], ["Capital Protected Note on Gold", "מוצר מובנה"]]) assert.equal(classify(n).cls, c, n);
});
test("every term an article lists exists, and all terms of the official list are taught", () => {
  const used = [...src.matchAll(/terms: \[(.*?)\]/g)].flatMap((m) => JSON.parse("[" + m[1] + "]")), known = TERMS.map((t) => t[0]);
  for (const t of used) assert.ok(known.includes(t), t);
  for (const t of ["Settlement", "Trade Date", "Value Date", "Custodian", "Corporate Action", "Stock Split", "Withholding Tax", "Accrued Interest", "Clean Price", "Dirty Price", "Par Value", "Coupon", "Maturity", "Duration", "Yield to Maturity", "NAV", "Investment Grade", "High Yield", "Money Market", "Structured Note", "Private Credit", "Direct Lending", "Limited Partnership", "Capital Call", "Distribution", "Reconciliation", "Break"]) assert.ok(used.includes(t), t);
});
