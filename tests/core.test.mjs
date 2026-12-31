import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const wrapper = new Function("exports", "require", "module", outputText);
  wrapper(mod.exports, require, mod);
  return mod.exports;
}

const coupons = loadTsModule("src/lib/constants/coupons.ts");
const formatPriceMod = loadTsModule("src/lib/utils/formatPrice.ts");
const formatPersianDateMod = loadTsModule("src/lib/utils/formatPersianDate.ts");
const rateLimitMod = loadTsModule("src/lib/security/rateLimit.ts");

test("formatPrice formats integers, decimals, and Persian numerals accurately", () => {
  const formatPrice = formatPriceMod.default;
  assert.equal(formatPrice(16500000), "۱۶,۵۰۰,۰۰۰");
  assert.equal(formatPrice(4.5), "۴.۵");
  assert.equal(formatPrice("۴۵۰۰"), "۴,۵۰۰");
  assert.equal(formatPrice(""), "");
});

test("formatPersianDate normalizes YYYY-MM-DD and DD/MM/YYYY into YYYY/MM/DD Persian digits", () => {
  const formatPersianDate = formatPersianDateMod.default;
  assert.equal(formatPersianDate("1404-10-11"), "۱۴۰۴/۱۰/۱۱");
  assert.equal(formatPersianDate("11/10/1404"), "۱۴۰۴/۱۰/۱۱");
  assert.equal(formatPersianDate(null), "");
});

test("calculateCouponDiscount enforces minOrderTotal, maxDiscount, and invalid codes", () => {
  const { calculateCouponDiscount } = coupons;

  const zood = calculateCouponDiscount("zood10", 2000000);
  assert.equal(zood.valid, true);
  assert.equal(zood.code, "ZOOD10");
  assert.equal(zood.discountAmount, 200000);

  const zoodCapped = calculateCouponDiscount("ZOOD10", 50000000);
  assert.equal(zoodCapped.valid, true);
  assert.equal(zoodCapped.discountAmount, 1500000);

  const vipFail = calculateCouponDiscount("VIP500", 2500000);
  assert.equal(vipFail.valid, false);
  assert.equal(vipFail.discountAmount, 0);

  const vipPass = calculateCouponDiscount("VIP500", 3500000);
  assert.equal(vipPass.valid, true);
  assert.equal(vipPass.discountAmount, 500000);

  const bad = calculateCouponDiscount("NOT_REAL", 1000000);
  assert.equal(bad.valid, false);
});

test("checkRateLimit blocks requests past threshold within window", () => {
  const { checkRateLimit } = rateLimitMod;
  const key = "unit-test:" + Date.now();
  assert.equal(checkRateLimit(key, 2, 60000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60000).allowed, true);
  const third = checkRateLimit(key, 2, 60000);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSeconds >= 1);
});
