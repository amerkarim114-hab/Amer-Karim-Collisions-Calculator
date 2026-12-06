# Amer Karim Collisions Calculator

One-dimensional collisions for secondary-school mechanics: momentum, kinetic energy, the coefficient of restitution, and recoil.

## What it does

- **Two-body collision:** give both masses, both velocities and the coefficient of restitution `e` (1 elastic, 0 perfectly inelastic, anything between). It returns the two velocities after the collision, momentum before and after, kinetic energy before and after, the energy lost, and the relative speed before and after (which equals `-e` times the approach speed). It states whether momentum came out conserved.
- **Recoil:** two bodies pushed apart from rest, with the momentum of each part and the kinetic energy of each part.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: the general collision with restitution, momentum, energy, recoil |
| `test.js` | Node tests: textbook cases plus 600 random collisions |

## Tests

```
node test.js
```

Checks the equal-mass elastic swap, the standard elastic case, the perfectly inelastic case, a light ball bouncing off a heavy wall, momentum conservation and the restitution relation for five values of `e`, the recoil momentum, and the validation errors. Then 600 random collisions check momentum conservation, the restitution relation, that energy never increases, and that equal masses swap velocities.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Collisions-Calculator/

## Author

Amer Karim. Unofficial student tool.
