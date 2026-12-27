# Interactive Visualization of Die Swell and Extrusion Flow Instabilities

ME455 Manufacturing of Polymeric Structures, Fall 2026, final project

- **Group number:** 8
- **Group members:** Azra Özdemir - Rasim Teoman Şardağ
- **Live page:** https://azraozdemirazra.github.io/die-swell-visualizer/

The application shows a polymer melt flowing through a round extrusion die and the strand that leaves it. The user changes the flow rate, die size, temperature and melt properties, and sees the predicted swell ratio, the strand diameter and the expected flow regime: stable, sharkskin, stick-slip or gross melt fracture.

## How to run

Open `index.html` in a current browser. There is nothing to install and no internet connection is needed.

**Dependencies:** none for the application. The optional checks need Node.js: `node tests/validate.js`.

## Files

| File | Content |
|---|---|
| `index.html` | The whole application: page, material data, model, animation and plots, in commented sections |
| `tests/validate.js` | Reads the model from `index.html` and checks it against lecture examples, hand calculations and the preset labels |

## Model

| Step | Equation |
|---|---|
| Wall shear rate (Rabinowitsch) | γ̇w = (4Q / πR³) · (3n + 1) / (4n) |
| Wall shear stress (power law) | τw = m₀·exp[−a(T − T₀)]·γ̇wⁿ |
| Pressure drop (Bagley) | Δp = 2τw(L + eR) / R |
| Recoverable shear | S_R = N₁ / (2τw) = τw / G |
| Swell, long die (Tanner) | B∞ = 0.13 + (1 + S_R²/2)^(1/6) |
| Deborah number | De = λ(T)·v̄ / L, with λ(T) = λ₀·exp[−a(T − T₀)/n] |
| Swell with land memory | B = B∞ + k(B∞ − 1.13)·exp(−1/De) |
| Velocity in the land | u/v̄ = (3n + 1)/(n + 1) · [1 − (r/R)^((n+1)/n)] |
| Regime | τw compared with three critical stresses |

**Why S_R = τw/G?** For a Maxwell fluid S_R = λγ̇w. With a constant λ of 0.3 s and a shear rate near 900 1/s this gives B of about 6, which is not realistic. The melt is shear thinning, so its effective relaxation time η/G falls with shear rate. Using it gives S_R = τw/G, which is Hooke's law in shear. The separate λ in De stands for the longest relaxation time, which controls how long the melt remembers the die entry.

**Land memory.** The last term in B is our own simplification. It gives the trend "longer land, less swell" and disappears when the melt has no elasticity (S_R = 0). The factor k is not measured. Set k = 0 to use the Tanner equation alone.

## Calculated or illustration

| Calculated | Illustration only |
|---|---|
| γ̇w, τw, η, Δp, N₁, S_R, De, B, Dₑ | Shape and size of ridges, bands and distortions |
| Velocity profiles and streamline positions in the land | Distance over which the strand swells |
| Final diameter (dashed line) | Flow in the funnel, axial scale |
| Regime, from τw and the set limits | Playback speed |

## Assumptions and limitations

- Steady, isothermal, fully developed flow in a round die, without wall slip. Viscous heating is ignored.
- The swell prediction has not been compared with measured data. G = 30 kPa is an assumption, so B shows trends. The page can calculate G from one measured swell ratio.
- The Tanner equation assumes a long land and ignores gravity, drawing, cooling and surface tension. It is reported to overpredict swell at high rates [6]. The page warns when S_R is above 6.
- The power law overpredicts viscosity at low shear rates.
- n = 1 alone does not make the melt inelastic, because G stays finite. A Newtonian fluid has no elasticity (S_R = 0) and gives B = 1.13.
- The defect limits come mainly from polyethylene and vary with grade, die material and temperature. Above them B is only a nominal average.

## Reproduce one example

1. Open `index.html`, press preset **1. PP, stable**, then **Save current case**.
2. Press preset **4. PP, sharkskin**, then **Save current case**. Only Q changes.
3. The table should show the values below. Both cases use PP at 200 °C, D₀ = 4 mm, L = 30 mm, G = 30 kPa, e = 2 and k = 0.35.

| Preset | Q (cm³/s) | τw (MPa) | Δp (MPa) | De | B | Regime |
|---|---|---|---|---|---|---|
| 1 | 0.8 | 0.054 | 1.83 | 0.64 | 1.32 | Stable |
| 4 | 6 | 0.116 | 3.94 | 4.77 | 1.68 | Sharkskin |

**Hand check of preset 4.** γ̇aw = 4(6000)/(π·2³) = 955 1/s. γ̇w = 955 × 2.14/1.52 = 1344 1/s. τw = 7500 × 1344^0.38 = 0.116 MPa. S_R = 116/30 = 3.86. B∞ = 0.13 + (1 + 3.86²/2)^(1/6) = 1.56. v̄ = 6000/(π·2²) = 477 mm/s, so De = 0.3 × 477/30 = 4.77. B = 1.56 + 0.35 × 0.43 × exp(−1/4.77) = 1.68.

**Physical reason.** The flow rate rises 7.5 times but τw only about 2.2 times, because the melt is shear thinning. The higher stress stores more elastic strain, so the strand swells more. τw also passes the 0.10 MPa limit, so sharkskin is expected.

**Second comparison.** Presets 2 and 3 use the lecture's pipe die example. Only L changes, from 30 to 90 mm. De falls from 3 to 1 and B from 1.58 to 1.53, while τw stays at 0.097 MPa.

## Data sources

| Data | Source |
|---|---|
| m₀, n, a, T₀ | ME455 lecture slides, "Melt Rheology", Table 3.1 [1] |
| λ₀ = 0.30 s for PP | Lecture's pipe die example [1]. Values for the other materials are assumed |
| Sharkskin from 0.10 MPa | Lecture rule of thumb [1] |
| Stick-slip from 0.43 MPa | Upper end of the 0.26 to 0.43 MPa sharkskin range attributed to Kalika and Denn for LLDPE [3, 4] |
| Gross fracture from 0.50 MPa | US patent 5,444,795 [5] |
| PE-LD: all limits at 0.13 MPa | Ramamurthy, as reported in US patent 5,508,051 [7] |
| G = 30 kPa, k = 0.35, e = 2 | Assumed |

The stick-slip and gross fracture limits are applied to PP, PE-HD, PS and PVC as an assumption.

## References

1. E. Yıldırım, ME455 lecture slides, "Melt Rheology" and "Extrusion Dies," Fall 2026.
2. R. I. Tanner, "A theory of die swell," *Journal of Polymer Science Part A-2*, 8, 2067–2078, 1970. The constant was 0.1 in this paper and 0.13 in later work.
3. D. S. Kalika and M. M. Denn, "Wall slip and extrudate distortion in linear low-density polyethylene," *Journal of Rheology*, 31, 815–834, 1987.
4. Chulalongkorn University thesis quoting the range in [3]: https://cuir.car.chula.ac.th/bitstream/123456789/71579/4/Jeerawan_ba_ch3_p.pdf
5. US patent 5,444,795: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5444795
6. B. Robertson, R. L. Thompson et al., "Theoretical prediction and experimental measurement of isothermal extrudate swell of monodisperse and bidisperse polystyrenes": https://durham-repository.worktribe.com/OutputFile/1380250
7. US patent 5,508,051: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5508051
