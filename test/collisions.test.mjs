import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const K = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("momentum and kinetic energy", () => {
  assert.equal(K.momentum(2, 3), 6);
  assert.equal(K.momentum(0.5, -4), -2);
  assert.equal(K.kinetic(2, 3), 9);
  assert.equal(K.kinetic(1, -1), 0.5);
});

test("elastic collision of equal masses swaps the velocities", () => {
  const r = K.elastic(2, 3, 2, -1);
  close(r.v1, -1, 1e-12, "v1");
  close(r.v2, 3, 1e-12, "v2");
  assert.equal(r.elastic, true);
});

test("elastic collision 1 kg at 2 m/s into 3 kg at rest: v1 = -1, v2 = 1", () => {
  const r = K.elastic(1, 2, 3, 0);
  close(r.v1, -1, 1e-12, "v1");
  close(r.v2, 1, 1e-12, "v2");
  close(r.pBefore, 2, 1e-12, "momentum before");
  close(r.pAfter, 2, 1e-12, "momentum after");
  close(r.kBefore, 2, 1e-12, "kinetic energy before");
  close(r.kAfter, 2, 1e-12, "kinetic energy after");
  close(r.lost, 0, 1e-12, "no energy lost in a perfectly elastic collision");
});

test("momentum is conserved for every coefficient of restitution", () => {
  for (const e of [0, 0.25, 0.5, 0.75, 1]) {
    const r = K.collide(3, 5, 7, -2, e);
    close(r.pAfter, r.pBefore, 1e-9, `momentum at e=${e}`);
    assert.ok(r.kAfter <= r.kBefore + 1e-9, `energy never increases at e=${e}`);
    close(r.relativeAfter, -e * r.relativeBefore, 1e-9, `relative velocity rule at e=${e}`);
  }
});

test("energy lost matches the textbook formula", () => {
  for (const [m1, u1, m2, u2, e] of [[1, 2, 3, 0, 0.5], [4, 6, 2, -3, 0.2], [2, 0, 5, 4, 0.8]]) {
    const r = K.collide(m1, u1, m2, u2, e);
    const expected = 0.5 * ((m1 * m2) / (m1 + m2)) * (1 - e * e) * Math.pow(u1 - u2, 2);
    close(r.lost, expected, 1e-9, `energy lost for m=${m1},${m2} e=${e}`);
  }
});

test("perfectly inelastic: the two bodies leave together", () => {
  const r = K.inelastic(2, 6, 4, 0);
  close(r.v1, r.v2, 1e-12, "same final velocity");
  close(r.v1, (2 * 6 + 4 * 0) / 6, 1e-12, "common velocity is total momentum over total mass");
  assert.ok(r.lost > 0, "energy is lost when they stick");
});

test("a heavier body hitting a lighter one at rest pushes it ahead", () => {
  const r = K.elastic(5, 2, 1, 0);
  assert.ok(r.v2 > r.v1, "the lighter body ends up faster");
  close(r.pAfter, 10, 1e-9, "momentum");
  close(r.kAfter, 10, 1e-9, "energy");
});

test("recoil: total momentum stays zero and the kinetic energies follow the mass ratio", () => {
  const r = K.recoil(2, 3, 4);
  close(r.v2, -1.5, 1e-12, "v2");
  close(r.p1 + r.p2, 0, 1e-12, "momentum cancels");
  close(r.k1, 9, 1e-12, "k1");
  close(r.k2, 4.5, 1e-12, "k2 = 0.5 m2 v2 squared");
});

test("bad input is refused with an error code, not a silent NaN", () => {
  const code = (fn) => {
    try { fn(); } catch (error) { return error.code; }
    return "no error";
  };
  assert.equal(code(() => K.collide(-1, 2, 3, 0, 1)), "ERR_MASS_POSITIVE");
  assert.equal(code(() => K.collide(1, 2, 0, 0, 1)), "ERR_MASS_POSITIVE");
  assert.equal(code(() => K.collide(1, NaN, 3, 0, 1)), "ERR_NOT_A_NUMBER");
  assert.equal(code(() => K.collide(1, 2, 3, 0, 1.5)), "ERR_RESTITUTION_RANGE");
  assert.equal(code(() => K.collide(1, 2, 3, 0, -0.1)), "ERR_RESTITUTION_RANGE");
  assert.equal(code(() => K.momentum(0, 5)), "ERR_MASS_POSITIVE");
  assert.equal(code(() => K.momentum(2, "abc")), "ERR_NOT_A_NUMBER");
  assert.throws(() => K.collide(-1, 2, 3, 0, 1), /ERR_MASS_POSITIVE/);
});

test("a missing coefficient of restitution means a perfectly elastic collision", () => {
  const a = K.collide(1, 2, 3, 0);
  const b = K.collide(1, 2, 3, 0, 1);
  assert.equal(a.e, 1);
  close(a.v1, b.v1, 1e-12, "v1");
  close(a.v2, b.v2, 1e-12, "v2");
});
