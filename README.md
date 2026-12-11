# Amer Karim - Collisions and Momentum Calculator

One-dimensional collisions for the Thanawiya momentum chapter: elastic, partly elastic and perfectly
inelastic collisions, with momentum and kinetic energy checked before and after, plus recoil. Every
number on the page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Collisions-Calculator/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Collisions-Calculator

## The model

```
v1 = (m1u1 + m2u2 + m2 e (u2 − u1)) / (m1 + m2)
v2 = (m1u1 + m2u2 + m1 e (u1 − u2)) / (m1 + m2)
relative velocity after = −e × relative velocity before
energy lost = ½ (m1 m2 / (m1 + m2)) (1 − e²) (u1 − u2)²
```

`e = 1` is perfectly elastic, `e = 0` is perfectly inelastic (the two bodies leave together), and
anything between is partly elastic.

## Worked examples the tests assert

**Elastic, 1 kg at 2 m/s into 3 kg at rest:** v1 = **−1 m/s**, v2 = **1 m/s**. Momentum is 2 kg·m/s
before and after, kinetic energy is 2 J before and after, and nothing is lost.

**Elastic, equal masses:** 2 kg at 3 m/s into 2 kg at −1 m/s gives −1 m/s and 3 m/s, the velocities
swapped, which is what equal masses always do.

**Perfectly inelastic, 2 kg at 6 m/s into 4 kg at rest:** both leave at **2 m/s** (total momentum
12 kg·m/s over 6 kg), kinetic energy falls from 36 J to 12 J, so **24 J** is lost, which matches the
formula above.

**Recoil, 2 kg pushed to 3 m/s against a 4 kg body:** the 4 kg body goes to **−1.5 m/s**, the
momenta cancel, and the kinetic energies are 9 J and 4.5 J.

## Tests

```bash
npm test          # node --test, 10 groups
```

Covered: momentum and kinetic energy; the equal-mass swap; the 1-into-3 elastic case checked on
velocities, momentum and energy; momentum conservation, energy never increasing, and the relative
velocity rule at e = 0, 0.25, 0.5, 0.75 and 1; the energy-lost formula against three separate cases;
the perfectly inelastic case leaving together; a heavy body hitting a light one; recoil; and every
refusal (negative or zero mass, a non-number, e outside 0 to 1, a missing e meaning elastic).

This repo needed no bug fix in the library: the suite passed against the shipped code as written.
The Arabic error messages are asserted too, so the page keeps explaining a refusal in his own words.

CI runs `node --check lib.js`, the original `test.js` that shipped with the page (kept, not
replaced), the new suite on Node 18, 20 and 22, and checks the page still loads `lib.js`.

## Layout

```
index.html   the page: collision inputs, coefficient of restitution, results and checks
lib.js       the library (UMD: browser global CollisionCore, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- One dimension only; no angles, no rotation, no friction with the floor.
- Bodies are point masses: no size, so no contact-time or deformation detail.
- e is a single number you choose; the tool does not estimate it from materials.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
