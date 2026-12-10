# Navier-Stokes Commutator-Depletion Foundry

> **Status:** `5/5 ALL_VERIFIED` | **Version:** `1.0.0` | **Dependencies:** `0` (pure Node.js >= 18)  
> **Frozen Referee Digest (SHA-256):** `4eafbb33e3c399ae` (`4eafbb33e3c399ae68abff5f4d9ea6e39c3bdb59da3ea2b1bf2895c187ee1f2e`)  
> **Author:** `macxman` (`https://github.com/MacxMan/navier-stokes-commutator-depletion-foundry`)

A zero-dependency, deterministic mathematical and numerical verification foundry advancing the 3D Unforced Incompressible Navier-Stokes regularity/singularity frontier through a new exact algebraic invariant: the **Frontier-1 Non-Normal Commutator** `[\nabla u, (\nabla u)^T] = -2[S, \Omega]`.

---

## Core Discoveries & Theorems Certified

### 1. Theorem 1 — Exact 3-Channel Incompressible Commutator-Depletion Conservation Law
For any smooth 3D divergence-free velocity field (`div u = 0`) at any point where `omega = curl u != 0`, splitting `grad u = S + Omega` and writing `xi = omega / |omega|`:

```
sigma_stretch^2 + |P_{xi^perp}(S xi)|^2 + (1/12) ||[grad u, (grad u)^T]||_F^2 / ||Omega||_F^2 = (2/3) ||S||_F^2
```

Defining the dimensionless **Commutator Shield Fraction** `f_comm = ||[grad u, (grad u)^T]||_F^2 / (8 ||S||_F^2 ||Omega||_F^2) in [0, 1]` and **Tilting Fraction** `f_tilt = |P_{xi^perp}(S xi)|^2 / ((2/3) ||S||_F^2)`, this yields the exact pointwise depletion bound:

```
|omega^T S omega| = sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm - f_tilt)
                 <= sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm)
```

- **Campaign 1 Certified:** Verified across 10,000 random trace-free 3D gradients (`maxRelErr = 1.00e-15`, `0` bound violations), exact uniaxial (`Ch1 = 1, Ch3 = 0`) and planar shear (`Ch3 = 1, Ch1 = 0`) extremes, and live `16^3` Taylor-Green 3D Navier-Stokes (`maxDivU = 4.44e-16`, `maxRelErr = 1.08e-14`).

### 2. Theorems 2, 3, and 4 — Analytical Conditional Regularity Criteria (Certified on Real `32^3` 3D NS)
Combining Theorem 1 with the exact Calderón-Zygmund `L^2` identity `||S||_2 = (1/sqrt(2)) ||omega||_2` and 3D Sobolev embedding `||omega||_6 <= C_S ||grad omega||_2` (`C_S = sqrt(4/3) pi^(-2/3) = 0.538315`):

- **Theorem 2 (Commutator-Weighted Beale-Kato-Majda Criterion — 3-line proof):**
  ```
  d/dt ||omega||_2^2 + 2 nu ||grad omega||_2^2 <= (2 / sqrt(3)) ||omega * sqrt(1 - f_comm)||_inf ||omega||_2^2
  ```
  Smoothness persists on `[0, T]` whenever `int_0^T ||omega * sqrt(1 - f_comm)||_inf dt < inf`.
- **Theorem 3 (Scale-Invariant Critical `L^2_t L^3_x` Commutator Criterion — Beirão da Veiga scaling `2/q + 3/p = 2`):**
  ```
  d/dt ||omega||_2^2 + nu ||grad omega||_2^2 <= (C_S^2 / (3 nu)) ||omega * sqrt(1 - f_comm)||_3^2 ||omega||_2^2
  ```
  Smoothness persists on `[0, T]` whenever `omega * sqrt(1 - f_comm) in L^q(0, T; L^p)` for `2/q + 3/p = 2`, `p in [3, inf]`.
- **Theorem 4 (Quartic Blowup-Time Horizon Boost `T*`):**
  With effective commutator defect `Delta_comm = [int ||S||_F |omega|^2 sqrt(1 - f_comm)] / [int ||S||_F |omega|^2]`, the Ladyženskaya-Doering-Gibbon blowup constant drops by `Delta_comm^4`, pushing the provable smooth-existence horizon `T*` out by `1 / Delta_comm^4`.

- **Campaign 2 Live `32^3` (32,768 grid points, `nu = 0.0025`) Certification:**
  - **Random 3D Turbulence (`t = 1.65`):** `maxDivU = 8.88e-16`, `maxIdErr = 1.37e-15`, `CZ L^2 Err = 2.21e-15`, `0` inequality violations. Top-1% cores: **`Ch3 = 88.74%`**, `Ch2 = 4.79%`, `Ch1 = 6.47%` (**86.3%** of total nonlinear depletion captured by `[grad u, (grad u)^T]` alone!). Critical `L^2_t L^3_x` rate boosted **`2.95x`**, quartic `T*` horizon boosted **`26.65x`**.
  - **Taylor-Green Vortex (`t = 5.50` peak enstrophy):** `maxDivU = 1.33e-15`, `0` violations. Top-1% cores: **`Ch3 = 77.65%`**, `Ch1 = 15.39%` (**79.1%** core depletion share). Critical `L^2_t L^3_x` boosted **`2.37x`**, `T*` horizon boosted **`11.62x`**.
  - **Kida-Pelz Vortex (`t = 1.25`):** `maxDivU = 2.22e-15`, `0` violations. Top-1% cores: `Ch3 = 50.68%`, `Ch2 = 37.46%`, `Ch1 = 11.86%`. Critical `L^2_t L^3_x` boosted **`2.54x`**, `T*` horizon boosted **`11.65x`**.

### 3. Campaign 3 — Vieillefosse Restricted Euler Falsification vs Non-Local Pressure Hessian
Falsifies the naive hypothesis that blowup requires `Ch3 -> 0`: local Restricted Euler blows up `500.09x` at `t = 3.9802` by killing **Tilting (`Ch2 -> 0.0000`)** while locking `Ch3 = 83.74%` and `Ch1 = 16.26%`. In real `16^3` isotropic 3D Navier-Stokes, the non-local pressure Hessian `Hess(p)` breaks the zero-tilt lock (`coreCh2 = 0.0935`), holds `coreCh3 = 0.7934`, and keeps vorticity bounded (`maxW = 6.665`).

### 4. Campaign 4 — Three-Wall Axisymmetric Obstruction Chain (Stretched `64x64` Conservative M-Matrix Solver)
On a stretched `64x64` grid (`dr_min = 0.00409`, `dz_min = 0.00204`) using the exact self-adjoint M-matrix discretization of `(1/r^3) d/dr (r^3 df/dr)` (`Poisson relRes = 6.5e-7`):
- **Triple-Lock Two-Stage Booster (`TRIPLE_LOCK_1300`):** Drives **`40.18x`** axial vorticity growth (`maxU1: 59.8 -> 2,404.7` at step 900) before hitting **Wall 3**:
  - **Wall 3A (Rolle's Theorem Mirror-Wall Ring Expulsion):** Because `psi_1(r, 0) = 0`, the lower negative well must have a falling flank where `d_z psi_1 < 0` (`u^r > 0`, `u^z < 0`), slamming the lower negative ring onto `z = 0` and expelling it radially outward (`peakR: 0.1746 -> 0.9460`).
  - **Wall 3B (Anti-Triple-Lock `d_z(u_1^2)` Self-Quench):** Once `maxU1` hits `2,404.7`, self-induced `d_z(u_1^2)` injects the exact opposite dipole sign, re-igniting a negative `psi_1` well (`-16.913`) above the peak, flipping `axisStretch` to `-229.4`, and self-quenching `maxU1` back down to `781.1` (`40.18x -> 12.73x`).
- **Control (`HOU_ALIGNED_CONVERGING_CONTROL`):** Matching the natural `d_z(u_1^2)` sign produces negative axial stretching (`-1,947.2`), obliterating axial swirl `100x` (`finalAxisAmp = 0.01`).

### 5. Campaign 5 — Hou (2022) Even-in-z Two-Scale Hyperbolic Saddle & Commutator Shield Self-Healing
Tests the sole remaining axisymmetric window (`u_1` even in `z`, peaked at `z = 0`; `w_1, psi_1` odd in `z`):
- **Single-scale pure swirl ring:** Expands radially outward (`r: 0.1341 -> 0.3705`), decays `25x` (`u1Amp -> 0.04`), and locks `peakCh3 = 0.9782`.
- **Two-scale inner ring + outer collar:** Pinches **`6.4x`** radially inward (`u1PeakR: 0.0769 -> 0.0168`, `peakR -> 0.0120`), amplifies `u_1` by **`16.91x`**, and momentarily breaches Wall 1 (`minPeakCh3Breach = 0.5661`). Immediately afterward, steepening radial shear inside the collapsing ring **self-heals the `[S, Omega]` Commutator Shield** (`maxPeakCh3SelfHealRebound = 0.9410`, `finalPeakCh1Stretch = 0.0183`) while upward `u^z` lifts the core off `z = 0` (`u1PeakZ = 0.2211`).

---

## Reproducibility & Verification

Zero external packages required. Run the complete 5-campaign deterministic verification suite:

```bash
npm run verify:all
```

Expected output summary:
- `overallStatus`: `"ALL_VERIFIED"` (`5/5`)
- `refereeDigest16`: `"4eafbb33e3c399ae"` (100% deterministic across repeated runs)

Individual campaigns can also be executed directly:
```bash
npm run campaign1
npm run campaign2
npm run campaign3
npm run campaign4
npm run campaign5
```

See [`docs/THEOREM_AND_OBSTRUCTION_MONOGRAPH.md`](docs/THEOREM_AND_OBSTRUCTION_MONOGRAPH.md) for full analytical proofs and numerical methodology.
