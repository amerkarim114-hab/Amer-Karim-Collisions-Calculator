"""Collisions and momentum in Python, the same rules and digits as lib.js.

The logic returns ids and numbers only: no prose, so the page can render the result in
Arabic or English. One command per line on stdin, one plain text line out.
"""
import math
import sys


class Bad(Exception):
    def __init__(self, code, param=''):
        super().__init__(code)
        self.code = code
        self.param = param


def num6(x):
    n = math.floor(abs(x) * 1000000 + 0.5)
    s = str(int(n)).rjust(7, '0')
    return ('-' if (x < 0 and n != 0) else '') + s[:-6] + '.' + s[-6:]


def pos(v, name):
    try:
        n = float(v)
    except (TypeError, ValueError):
        raise Bad('ERR_NOT_A_NUMBER', name)
    if not math.isfinite(n) or n <= 0:
        raise Bad('ERR_MASS_POSITIVE', name)
    return n


def real(v, name):
    try:
        n = float(v)
    except (TypeError, ValueError):
        raise Bad('ERR_NOT_A_NUMBER', name)
    if not math.isfinite(n):
        raise Bad('ERR_NOT_A_NUMBER', name)
    return n


def momentum(m, v):
    return pos(m, 'm') * real(v, 'v')


def kinetic(m, v):
    mm, vv = pos(m, 'm'), real(v, 'v')
    return 0.5 * mm * vv * vv


def collide(m1, u1, m2, u2, e):
    m1 = pos(m1, 'm1')
    m2 = pos(m2, 'm2')
    u1 = real(u1, 'u1')
    u2 = real(u2, 'u2')
    if e is None or e == '':
        e = 1
    e = real(e, 'e')
    if e < 0 or e > 1:
        raise Bad('ERR_RESTITUTION_RANGE')
    total = m1 + m2
    v1 = (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / total
    v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / total
    p_before = m1 * u1 + m2 * u2
    p_after = m1 * v1 + m2 * v2
    k_before = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2
    k_after = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2
    if abs(e - 1) < 1e-12:
        kind = 'elastic'
    elif e == 0:
        kind = 'perfect'
    else:
        kind = 'partial'
    return {
        'type': kind, 'e': e, 'v1': v1, 'v2': v2,
        'pBefore': p_before, 'pAfter': p_after,
        'kBefore': k_before, 'kAfter': k_after,
        'lost': k_before - k_after,
        'relBefore': u1 - u2, 'relAfter': v1 - v2,
    }


def recoil(m1, v1, m2):
    m1 = pos(m1, 'm1')
    m2 = pos(m2, 'm2')
    v1 = real(v1, 'v1')
    return {
        'v2': -m1 * v1 / m2, 'p1': m1 * v1, 'p2': -m1 * v1,
        'k1': 0.5 * m1 * v1 * v1, 'k2': 0.5 * m1 * v1 * v1 * (m1 / m2),
    }


def run(line):
    parts = line.split()
    cmd = parts[0]
    if cmd == 'collide':
        r = collide(parts[1], parts[2], parts[3], parts[4], parts[5] if len(parts) > 5 else '1')
        return 'OK type=%s v1=%s v2=%s pBefore=%s pAfter=%s kBefore=%s kAfter=%s lost=%s relBefore=%s relAfter=%s' % (
            r['type'], num6(r['v1']), num6(r['v2']), num6(r['pBefore']), num6(r['pAfter']),
            num6(r['kBefore']), num6(r['kAfter']), num6(r['lost']), num6(r['relBefore']), num6(r['relAfter']))
    if cmd == 'momentum':
        return 'OK p=' + num6(momentum(parts[1], parts[2]))
    if cmd == 'kinetic':
        return 'OK k=' + num6(kinetic(parts[1], parts[2]))
    if cmd == 'recoil':
        r = recoil(parts[1], parts[2], parts[3])
        return 'OK v2=%s p1=%s p2=%s k1=%s k2=%s' % (
            num6(r['v2']), num6(r['p1']), num6(r['p2']), num6(r['k1']), num6(r['k2']))
    raise Bad('ERR_UNKNOWN_COMMAND', cmd)


def main(argv):
    lines = [' '.join(argv)] if argv else sys.stdin.read().splitlines()
    for line in lines:
        if not line.strip():
            continue
        try:
            print(run(line.strip()))
        except Bad as error:
            print('ERROR ' + error.code + ' ' + (error.param or '-'))
        except IndexError:
            print('ERROR ERR_NOT_A_NUMBER -')


if __name__ == '__main__':
    main(sys.argv[1:])
