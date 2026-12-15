// Shared fixtures: the same cases the Python, C++ and Java builds must reproduce.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const K = require("../lib.js");
const cases = JSON.parse(readFileSync(new URL("../cases.json", import.meta.url), "utf8"));

const code = (fn) => {
  try { fn(); } catch (error) { return error.code; }
  return "no error";
};

const run = (input) => {
  const [cmd, ...a] = input.split(/\s+/);
  try {
    if (cmd === "collide") {
      const r = K.collide(a[0], a[1], a[2], a[3], a[4]);
      return ["OK", "type=" + r.type, "v1=" + r.v1.toFixed(6), "v2=" + r.v2.toFixed(6),
        "pBefore=" + r.pBefore.toFixed(6), "pAfter=" + r.pAfter.toFixed(6),
        "kBefore=" + r.kBefore.toFixed(6), "kAfter=" + r.kAfter.toFixed(6),
        "lost=" + r.lost.toFixed(6), "relBefore=" + r.relativeBefore.toFixed(6),
        "relAfter=" + r.relativeAfter.toFixed(6)].join(" ");
    }
    if (cmd === "momentum") return "OK p=" + K.momentum(a[0], a[1]).toFixed(6);
    if (cmd === "kinetic") return "OK k=" + K.kinetic(a[0], a[1]).toFixed(6);
    if (cmd === "recoil") {
      const r = K.recoil(a[0], a[1], a[2]);
      return "OK v2=" + r.v2.toFixed(6) + " p1=" + r.p1.toFixed(6) + " p2=" + r.p2.toFixed(6) +
        " k1=" + r.k1.toFixed(6) + " k2=" + r.k2.toFixed(6);
    }
    return "ERROR ERR_UNKNOWN_COMMAND " + cmd;
  } catch (error) {
    const name = error.params && error.params.name ? error.params.name : "-";
    return "ERROR " + (error.code || "ERR_NOT_A_NUMBER") + " " + name;
  }
};

for (const item of cases) {
  test(`fixture ${item.name}`, () => {
    assert.equal(run(item.input), item.expected);
  });
}

test("the page and the fixtures share one error vocabulary", () => {
  assert.equal(code(() => K.collide(0, 1, 2, 3, 1)), "ERR_MASS_POSITIVE");
  assert.equal(code(() => K.collide(1, 2, 3, 4, 2)), "ERR_RESTITUTION_RANGE");
});
