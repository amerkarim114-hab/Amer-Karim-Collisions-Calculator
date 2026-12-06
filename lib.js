// Amer Karim Collisions & Momentum Calculator - 1D collisions (no DOM, SI units)
(function (root) {
  'use strict';

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error('الكتلة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function momentum(m, v) { return pos(m, 'm') * real(v, 'v'); }
  function kinetic(m, v) { var mm = pos(m, 'm'), vv = real(v, 'v'); return 0.5 * mm * vv * vv; }

  // 1D collision with coefficient of restitution e (e=1 elastic, e=0 perfectly inelastic)
  function collide(m1, u1, m2, u2, e) {
    m1 = pos(m1, 'm1'); m2 = pos(m2, 'm2');
    u1 = real(u1, 'u1'); u2 = real(u2, 'u2');
    if (e === undefined || e === null || e === '') e = 1;
    e = Number(e);
    if (!isFinite(e) || e < 0 || e > 1) throw new Error('معامل الارتجاع لازم يكون بين 0 و 1');
    var M = m1 + m2;
    var v1 = (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / M;
    var v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / M;
    var pBefore = m1 * u1 + m2 * u2;
    var pAfter = m1 * v1 + m2 * v2;
    var kBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
    var kAfter = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
    return {
      e: e, v1: v1, v2: v2,
      pBefore: pBefore, pAfter: pAfter,
      kBefore: kBefore, kAfter: kAfter,
      lost: kBefore - kAfter,
      relativeBefore: u1 - u2,
      relativeAfter: v1 - v2,
      elastic: Math.abs(e - 1) < 1e-12
    };
  }

  function elastic(m1, u1, m2, u2) { return collide(m1, u1, m2, u2, 1); }
  function inelastic(m1, u1, m2, u2) { return collide(m1, u1, m2, u2, 0); }

  // Body of mass m1 pushed apart from m2 (explosion / recoil), total momentum zero
  function recoil(m1, v1, m2) {
    m1 = pos(m1, 'm1'); m2 = pos(m2, 'm2');
    v1 = real(v1, 'v1');
    return { v1: v1, v2: -m1 * v1 / m2, p1: m1 * v1, p2: -m1 * v1, k1: 0.5 * m1 * v1 * v1, k2: 0.5 * m1 * v1 * v1 * (m1 / m2) };
  }

  var api = { collide: collide, elastic: elastic, inelastic: inelastic, momentum: momentum, kinetic: kinetic, recoil: recoil };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CollisionCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
