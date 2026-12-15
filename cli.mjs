// Command line for the collision rules: one command per line on stdin.
// Output is ids and numbers only, so verify.py can compare it exactly in every language.
import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const K = require('./lib.js');

const num = x => {
  const p = 1000000, n = Math.floor(Math.abs(x) * p + 0.5), s = String(n).padStart(7, '0');
  return (x < 0 && n !== 0 ? '-' : '') + s.slice(0, s.length - 6) + '.' + s.slice(s.length - 6);
};

function run(line) {
  const parts = line.trim().split(/\s+/);
  const cmd = parts[0];
  try {
    if (cmd === 'collide') {
      const r = K.collide(parts[1], parts[2], parts[3], parts[4], parts.length > 5 ? parts[5] : '1');
      return 'OK type=' + r.type + ' v1=' + num(r.v1) + ' v2=' + num(r.v2) + ' pBefore=' + num(r.pBefore)
        + ' pAfter=' + num(r.pAfter) + ' kBefore=' + num(r.kBefore) + ' kAfter=' + num(r.kAfter)
        + ' lost=' + num(r.lost) + ' relBefore=' + num(r.relativeBefore) + ' relAfter=' + num(r.relativeAfter);
    }
    if (cmd === 'momentum') return 'OK p=' + num(K.momentum(parts[1], parts[2]));
    if (cmd === 'kinetic') return 'OK k=' + num(K.kinetic(parts[1], parts[2]));
    if (cmd === 'recoil') {
      const r = K.recoil(parts[1], parts[2], parts[3]);
      return 'OK v2=' + num(r.v2) + ' p1=' + num(r.p1) + ' p2=' + num(r.p2) + ' k1=' + num(r.k1) + ' k2=' + num(r.k2);
    }
    throw Object.assign(new Error('ERR_UNKNOWN_COMMAND'), { code: 'ERR_UNKNOWN_COMMAND', params: { name: cmd } });
  } catch (error) {
    const code = error.code || 'ERR_NOT_A_NUMBER';
    const param = (error.params && error.params.name) || '-';
    return 'ERROR ' + code + ' ' + param;
  }
}

const args = process.argv.slice(2);
const lines = args.length ? [args.join(' ')] : createInterface({ input: process.stdin });
for await (const line of lines) {
  if (!line.trim()) continue;
  console.log(run(line));
}
