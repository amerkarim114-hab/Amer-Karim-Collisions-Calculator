const C = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// equal masses, elastic: velocities swap
let r = C.elastic(2, 5, 2, -3);
close(r.v1, -3); close(r.v2, 5);

// elastic textbook case
r = C.elastic(1, 4, 2, 0);
close(r.v1, -4 / 3); close(r.v2, 8 / 3);
close(r.kBefore, r.kAfter);

// perfectly inelastic: they move together
r = C.inelastic(3, 6, 1, -2);
close(r.v1, (3 * 6 + 1 * -2) / 4); close(r.v1, r.v2);
a.ok(r.lost > 0);

// heavy wall: light ball bounces back with almost the same speed
r = C.elastic(1, 10, 1e6, 0);
close(r.v1, -10, 1e-4);
a.ok(r.v2 >= 0 && r.v2 < 0.001);

// momentum is always conserved, energy only when e = 1
for (const e of [0, 0.2, 0.5, 0.8, 1]) {
  const out = C.collide(2.5, 3, 1.5, -1, e);
  close(out.pBefore, out.pAfter, 1e-12);
  close(out.relativeAfter, -e * out.relativeBefore, 1e-12);
  if (e === 1) close(out.lost, 0, 1e-12); else a.ok(out.lost > -1e-12);
}

// recoil
r = C.recoil(0.02, 400, 4);
close(r.p1 + r.p2, 0);
close(r.v2, -2);

// validation
a.throws(() => C.collide(0, 1, 1, 0, 1));
a.throws(() => C.collide(1, 1, 1, 0, 1.5));
a.throws(() => C.collide(1, 'x', 1, 0, 1));
a.throws(() => C.momentum(-1, 2));

// random
let seed = 2024;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 600; i++) {
  const m1 = 0.1 + rnd() * 50, m2 = 0.1 + rnd() * 50;
  const u1 = (rnd() - 0.5) * 40, u2 = (rnd() - 0.5) * 40;
  const e = rnd();
  const out = C.collide(m1, u1, m2, u2, e);
  close(out.pBefore, out.pAfter, 1e-9);
  close(out.relativeAfter, -e * out.relativeBefore, 1e-9);
  a.ok(out.lost >= -1e-9);
  // the inelastic case always ends with one common velocity
  const ine = C.inelastic(m1, u1, m2, u2);
  close(ine.v1, ine.v2, 1e-12);
  close(ine.v1, (m1 * u1 + m2 * u2) / (m1 + m2), 1e-12);
  // elastic with equal masses swaps velocities
  if (Math.abs(m1 - m2) < 1e-9) {
    const eq = C.elastic(m1, u1, m1, u2);
    close(eq.v1, u2, 1e-9); close(eq.v2, u1, 1e-9);
  }
}
console.log('collision tests passed (600 random collisions)');
