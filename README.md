<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or One Day</a>
</p>

---

# Amer Karim Collisions Calculator

One-dimensional collisions, momentum and recoil in SI units, as a single page that
works in Arabic and English.

Live page: https://amerkarim114-hab.github.io/Amer-Karim-Collisions-Calculator/

## What the page does

- **Collision** panel: two masses and two velocities plus a coefficient of restitution
  `e`. It reports the final velocities, the momentum and kinetic energy before and after,
  the energy lost, and the relative velocity before and after.
- **Recoil** panel: one piece pushed away from another (explosion or gun recoil). It
  reports the second velocity and both momenta and kinetic energies.
- Every result is checked against momentum conservation and shown to four decimals.

`e = 1` is a perfectly elastic collision, `e = 0` is perfectly inelastic, and anything
between is partly elastic. Leaving the field empty means `e = 1`.

## Interface language

The Arabic interface is the default. The button in the toolbar switches to English and
back, and the choice is remembered in `localStorage` under `amer-collisions-locale`.
Arabic mode is right to left; English mode is left to right.

Every visible word, including the error messages, comes from `locales.mjs`, keyed by a
step id. The logic files never hold prose: they return ids and numbers only, so both
languages render from the same numbers.

## Files

| File | Role |
| --- | --- |
| `index.html` | The page: markup, `data-i18n` hooks, the language button |
| `style.css` | All styling, including the single-column layout below 420px |
| `app.mjs` | Page wiring: reads the fields, calls the rules, renders the chosen language |
| `locales.mjs` | `LOCALES.ar` and `LOCALES.en`, the same keys in both |
| `lib.js` | The collision rules (no DOM, no prose) |
| `logic.py`, `logic.cpp`, `Logic.java` | The same rules in Python, C++ and Java |
| `cli.mjs` | The same text commands in JavaScript |
| `cases.json` | Shared fixtures: the expected output line for each case |
| `verify.py` | Runs every fixture through all four languages and compares the text |
| `test/` | `node --test` tests: the rules, and the shared fixtures |

## Commands

Each language build reads one command per line:

```
collide <m1> <u1> <m2> <u2> [e]
momentum <m> <v>
kinetic <m> <v>
recoil <m1> <v1> <m2>
```

Example:

```
$ printf 'collide 1 2 3 0 1\n' | node cli.mjs
OK type=elastic v1=-1.000000 v2=1.000000 pBefore=2.000000 pAfter=2.000000 kBefore=2.000000 kAfter=2.000000 lost=0.000000 relBefore=2.000000 relAfter=-2.000000
```

Bad input returns an id, never prose:

```
$ printf 'momentum 0 5\n' | node cli.mjs
ERROR ERR_MASS_POSITIVE m
```

Error ids: `ERR_MASS_POSITIVE` (mass not above zero), `ERR_NOT_A_NUMBER`,
`ERR_RESTITUTION_RANGE` (e outside 0 to 1), `ERR_UNKNOWN_COMMAND`.

## Tests

```
node --test test/*.test.mjs   # rules and shared fixtures in JavaScript
python3 verify.py             # the same fixtures in JS, Python, C++ and Java
```

`verify.py` compiles `logic.cpp` with `-Wall -Wextra -Wpedantic -Werror` and runs
`Logic.java` directly, so a compiler warning fails the run. Every language must print
the fixture's expected line character for character, which is why all four use the same
six-decimal writer.

## Publishing

The page is served by GitHub Pages from `main`. Releases go through a branch and a pull
request so the whole build is tested before `main` changes.

## License

MIT.
