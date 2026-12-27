/* Run: node tests/validate.js
 * Reads the data and model blocks straight from index.html, so it tests the code that the page runs. */
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = n => html.split('/* ' + n + ' START */')[1].split('/* ' + n + ' END */')[0];
const M = new Function(cut('DATA') + cut('MODEL') +
  'return { MATERIALS, PRESETS, DEFAULTS, tanner, computeRheology, flowAtStress, modulusFromSwell, uProfile, flowFraction };')();
let bad = 0;
const report = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
const near = (name, got, want, tol) => report(Math.abs(got - want) <= tol * Math.abs(want), `${name}: ${got.toPrecision(5)} (expected ${want})`);
const base = { ...M.MATERIALS.PP, ...M.DEFAULTS, T: 200, D0: 4, L: 30, Q: 0.8 };

// ME455 worked example "Capillary Test": R = 0.5 mm, L = 20 mm, Q = 20 mm³/s, n = 0.38, dp = 10 MPa
const c = M.computeRheology({ ...base, D0: 1, L: 20, Q: 0.02, e: 0, m0: 0.125e6 / Math.pow(286.6, 0.38) });
near('lecture: apparent shear rate', c.gamma_aw, 204, 0.01);
near('lecture: corrected shear rate', c.gamma_w, 287, 0.01);
near('lecture: pressure drop MPa', c.dp_MPa, 10, 0.01);
near('lecture: viscosity', c.eta, 436, 0.01);
// ME455 worked example "Pipe Die Land": De = 3 at L = 30 mm and De = 1 at L = 90 mm
near('lecture: De, 30 mm land', M.computeRheology({ ...base, Q: 3.77 }).De, 3, 0.001);
near('lecture: De, 90 mm land', M.computeRheology({ ...base, Q: 3.77, L: 90 }).De, 1, 0.001);
// Limits and inverse functions
near('Newtonian swell', M.tanner(0), 1.13, 1e-9);
near('flow at critical stress', M.computeRheology({ ...base, Q: M.flowAtStress(0.1, base) }).tau_MPa, 0.1, 1e-6);
const r = M.computeRheology(base);
near('modulus from swell', M.modulusFromSwell(r.B_inf, r.tau_MPa), 30, 1e-6);
near('profile carries all the flow', M.flowFraction(1, 0.38), 1, 1e-9);
let s = 0; for (let i = 0; i < 20000; i++) { const x = (i + .5) / 20000; s += 2 * x * M.uProfile(x, 0.38) / 20000; }
near('profile mean velocity', s, 1, 1e-4);
// README hand calculation, preset 4
const h = M.computeRheology({ ...base, Q: 6 });
near('hand check: wall stress MPa', h.tau_MPa, 0.1158, 0.005);
near('hand check: long-die swell', h.B_inf, 1.556, 0.005);
near('hand check: swell', h.B, 1.68, 0.005);
// Every preset must give the regime in its label
for (const { label, expect, mat, ...p } of M.PRESETS) {
  const q = M.computeRheology({ ...M.MATERIALS[mat], ...M.DEFAULTS, ...p });
  report(q.predictedRegime === expect, `${label}: ${q.predictedRegime}, tau ${q.tau_MPa.toFixed(3)} MPa, dp ${q.dp_MPa.toFixed(2)}, De ${q.De.toFixed(2)}, B ${q.B.toFixed(2)}`);
}
console.log(bad ? bad + ' check(s) failed' : 'All checks passed');
process.exit(bad ? 1 : 0);
