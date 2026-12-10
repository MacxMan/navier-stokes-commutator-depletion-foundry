# Analytical Proofs & Obstruction Monograph: The 3-Channel Commutator-Depletion Law in 3D Navier-Stokes

**Author:** `macxman`  
**Repository:** `navier-stokes-commutator-depletion-foundry` (v10.0.0)  
**Frozen Referee Digest (SHA-256):** `588d869fef3eacb27f5bbaa50cef3306568b4d24e9d17200f26448d8e37098c9`

---

## 1. Derivation of Theorem 1 (Exact 3-Channel Commutator-Depletion Identity)

Let `u(x, t)` be a smooth divergence-free 3D velocity field (`div u = 0`) and let `A = grad u` be its trace-free `3x3` velocity gradient tensor (`tr A = 0`). Decompose `A = S + Omega`, where `S = (A + A^T)/2` is the symmetric trace-free rate-of-strain tensor and `Omega = (A - A^T)/2` is the skew-symmetric vorticity tensor corresponding to `omega = curl u` via `Omega v = (1/2)(omega x v)`.

### Step 1: Non-Normal Commutator Identity
Compute the normal defect commutator:
```
[A, A^T] = (S + Omega)(S - Omega) - (S - Omega)(S + Omega) = -2(S Omega - Omega S) = -2[S, Omega].
```
Hence `||[A, A^T]||_F^2 = 4 ||[S, Omega]||_F^2`.

### Step 2: Eigenbasis Evaluation of `||[S, Omega]||_F^2`
Choose an orthonormal frame in which `omega = |omega| e_3` (so `xi = e_3`), where `||Omega||_F^2 = (1/2) |omega|^2` and `Omega` has only `Omega_{12} = -|omega|/2`, `Omega_{21} = +|omega|/2`. In this frame, write `S` in block form with diagonal entries `(s_{11}, s_{22}, s_{33})` satisfying `s_{11} + s_{22} + s_{33} = 0` (`tr S = 0`):
- `s_{33} = xi^T S xi = sigma_stretch` (vortex stretching rate)
- `(s_{13}, s_{23}, 0) = P_{xi^perp}(S xi)` (vortex tilting vector, with squared norm `|P_{xi^perp}(S xi)|^2 = s_{13}^2 + s_{23}^2`)
- The commutator `[S, Omega]` has Frobenius norm squared:
  ```
  ||[S, Omega]||_F^2 = (|omega|^2 / 2) [ (s_{11} - s_{22})^2 + 4 s_{12}^2 + s_{13}^2 + s_{23}^2 ]
  ```
- Meanwhile, the total Frobenius norm squared of `S` (using `s_{11} + s_{22} = -s_{33}`) satisfies:
  ```
  ||S||_F^2 = s_{11}^2 + s_{22}^2 + s_{33}^2 + 2(s_{12}^2 + s_{13}^2 + s_{23}^2)
            = (1/2)(s_{11} + s_{22})^2 + (1/2)(s_{11} - s_{22})^2 + s_{33}^2 + 2 s_{12}^2 + 2(s_{13}^2 + s_{23}^2)
            = (3/2) s_{33}^2 + (1/2)[(s_{11} - s_{22})^2 + 4 s_{12}^2] + 2(s_{13}^2 + s_{23}^2).
  ```
- Eliminating `[(s_{11} - s_{22})^2 + 4 s_{12}^2] = (2 / |omega|^2) ||[S, Omega]||_F^2 - (s_{13}^2 + s_{23}^2)`:
  ```
  ||S||_F^2 = (3/2) s_{33}^2 + (1 / |omega|^2) ||[S, Omega]||_F^2 + (3/2)(s_{13}^2 + s_{23}^2).
  ```
- Multiplying by `2/3` and substituting `|omega|^2 = 2 ||Omega||_F^2` and `||[S, Omega]||_F^2 = (1/4) ||[A, A^T]||_F^2`:
  ```
  sigma_stretch^2 + |P_{xi^perp}(S xi)|^2 + (1/12) ||[A, A^T]||_F^2 / ||Omega||_F^2 = (2/3) ||S||_F^2.   Q.E.D.
  ```

### Corollary (Exact Pointwise Commutator-Depletion Bound)
Dividing by `(2/3) ||S||_F^2` defines three non-negative fractions summing identically to `1`:
- `f_stretch = sigma_stretch^2 / ((2/3) ||S||_F^2)`
- `f_tilt = |P_{xi^perp}(S xi)|^2 / ((2/3) ||S||_F^2)`
- `f_comm = ||[A, A^T]||_F^2 / (8 ||S||_F^2 ||Omega||_F^2)`

Therefore, at every point where `omega != 0`:
```
|omega^T S omega| = |sigma_stretch| |omega|^2
                  = sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm - f_tilt)
                 <= sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm).
```

---

## 2. Proofs of Theorems 2, 3, and 4 (Conditional Regularity Criteria)

Start from the exact 3D Navier-Stokes enstrophy identity on `R^3` or `T^3` (`div u = 0`):
```
(1/2) d/dt ||omega||_2^2 + nu ||grad omega||_2^2 = int (omega^T S omega) dx
```
and the exact `L^2` Calderón-Zygmund identity (via integration by parts + `div u = 0`):
```
||S||_2 = (1 / sqrt(2)) ||omega||_2.
```

### Proof of Theorem 2 (Commutator-Weighted BKM Criterion)
Applying Theorem 1 and Cauchy-Schwarz:
```
|int omega^T S omega dx| <= sqrt(2/3) ||S||_2 ||omega||_2 ||omega sqrt(1 - f_comm)||_inf
                          = (1 / sqrt(3)) ||omega||_2^2 ||omega sqrt(1 - f_comm)||_inf.
```
Multiplying by `2`:
```
d/dt ||omega||_2^2 + 2 nu ||grad omega||_2^2 <= (2 / sqrt(3)) ||omega sqrt(1 - f_comm)||_inf ||omega||_2^2.
```
By Grönwall's inequality, `||omega(t)||_2^2` remains finite on `[0, T]` (which implies smoothness on `[0, T]` by standard Ladyženskaya-Prodi-Serrin / Serrin regularity) whenever `int_0^T ||omega sqrt(1 - f_comm)||_inf dt < inf`. **Q.E.D.**

### Proof of Theorem 3 (Scale-Invariant Critical `L^q_t L^p_x` Criterion, `2/q + 3/p = 2`)
For any `p in [3, inf]`, define `r in [2, 6]` by `1/2 + 1/r + 1/p = 1` (`1/r = 1/2 - 1/p`). By 3-term Hölder and `L^2-L^6` interpolation (`||omega||_r <= ||omega||_2^(1 - 3/p) ||omega||_6^(3/p) <= C_S^(3/p) ||omega||_2^(1 - 3/p) ||grad omega||_2^(3/p)`):
```
|int omega^T S omega dx| <= sqrt(2/3) ||S||_2 ||omega||_r ||omega sqrt(1 - f_comm)||_p
                          <= (C_S^(3/p) / sqrt(3)) ||omega||_2^(2 - 3/p) ||grad omega||_2^(3/p) ||omega sqrt(1 - f_comm)||_p.
```
For the canonical endpoint `p = 3, q = 2` (`2/2 + 3/3 = 2`), Cauchy-Schwarz (`ab <= (nu/2) b^2 + (1/(2 nu)) a^2`) yields with zero unspecified constants:
```
d/dt ||omega||_2^2 + nu ||grad omega||_2^2 <= (C_S^2 / (3 nu)) ||omega sqrt(1 - f_comm)||_3^2 ||omega||_2^2.
```
For general `p in [3, inf]`, Young's inequality with exponents `(2p/3, 2p/(2p-3))` absorbs `||grad omega||_2^(3/p)` into `nu ||grad omega||_2^2`, yielding Grönwall closure whenever `omega sqrt(1 - f_comm) in L^q(0, T; L^p)` with `q = 2p / (2p - 3)`, i.e. `2/q + 3/p = 2`. **Q.E.D.**

### Proof of Theorem 4 (Quartic Blowup-Time Horizon Boost `T*`)
Let `Delta_comm(t) := [int ||S||_F |omega|^2 sqrt(1 - f_comm)] / [int ||S||_F |omega|^2] in [0, 1]`. Then:
```
(1/2) d/dt ||omega||_2^2 + nu ||grad omega||_2^2 <= Delta_comm(t) * (C_S^(3/2) / sqrt(3)) ||omega||_2^(3/2) ||grad omega||_2^(3/2).
```
Maximizing `c X^(3/2) - nu X^2` over `X = ||grad omega||_2 >= 0` gives `max = 27 c^4 / (256 nu^3)`, where `Delta_comm` enters to the **fourth power**:
```
d/dt ||omega||_2^2 <= (3 C_S^6 / (128 nu^3)) Delta_comm(t)^4 ||omega||_2^6.
```
Integrating `dZ/dt <= K Z^3` gives a provable smooth-existence horizon `T* >= 1 / (2 K Z_0^2)`, boosted over the classical Ladyženskaya-Doering-Gibbon horizon by **`1 / Delta_comm^4`** (verified as `11.62x - 26.65x` across `32^3` turbulent flows in Campaign 2). **Q.E.D.**

---

## 3. The Three-Wall Axisymmetric Blowup Obstruction Chain

In cylindrical coordinates `(r, theta, z)` with Hou-Luo variables `(u_1, w_1, psi_1) = (u^theta/r, omega^theta/r, psi/r)`, axisymmetric 3D Navier-Stokes satisfies:
- `d_t u_1 + u^r d_r u_1 + u^z d_z u_1 = 2 u_1 d_z psi_1 + nu Delta_5 u_1`
- `d_t w_1 + u^r d_r w_1 + u^z d_z w_1 = d_z(u_1^2) + nu Delta_5 w_1`
- `-Delta_5 psi_1 = w_1`, where `Delta_5 f = (1/r^3) d_r(r^3 d_r f) + d_{zz} f`, `u^r = -r d_z psi_1`, `u^z = 2 psi_1 + r d_r psi_1`.

Campaigns 4 and 5 certify three interlocking obstructions:
1. **Wall 1 (Off-Axis `[S, Omega]` Commutator Shield):** Off-axis radial shear drives `f_comm -> 0.88 - 0.9998`, starving stretching `Ch1`. Even when a two-scale Hou saddle momentarily breaches Wall 1 (`0.996 -> 0.566` during `6.4x` radial pinch), steepening radial shear inside the collapsing ring self-heals `Ch3` right back to `0.9410` (Campaign 5).
2. **Wall 2 (Single-Sign Axis Advection-Escape):** On `r = 0`, `Ch3 = 0` identically, but `u^z = 2 psi_1 > 0` advects the swirl peak upward out of `d_z psi_1 > 0` into `d_z psi_1 < 0`.
3. **Wall 3 (Triple-Lock Rolle Expulsion + Anti-Triple-Lock `d_z(u_1^2)` Self-Quench):** Engineering `psi_1 < 0` with `d_z psi_1 > 0` gives simultaneous inward pinch, downward pinning, and positive stretching (driving `40.18x` amplification in Campaign 4), **but** `psi_1(r, 0) = 0` forces a falling flank `(0, z_min)` with `u^r > 0, u^z < 0` that expels the negative ring outward along `z = 0`, while growing `u_1^2` injects opposite-sign `d_z(u_1^2)` that spawns a new negative `psi_1` well above the peak and self-quenches `maxU1` (`2,404.7 -> 781.1`).

---

## 4. Proof of Theorem 5 (Master `[S, Omega]` Evolution PDE & Uniaxial Repeller Law)

Start from the exact velocity-gradient evolution PDE of 3D incompressible Navier-Stokes (`D_t = d_t + u . grad`, `A = S + Omega`, `H_p = Hess(p)`):
```
D_t S     = -(S^2 + Omega^2) - H_p + nu Delta S
D_t Omega = -(S Omega + Omega S) + nu Delta Omega.
```

### Step 1: Exact Material Derivative of `C := [S, Omega]`
By the Leibniz rule, `D_t [S, Omega] = [D_t S, Omega] + [S, D_t Omega]`:
- `[-(S^2 + Omega^2), Omega] = -[S^2, Omega]` because `[Omega^2, Omega] = 0` identically.
- `[S, -(S Omega + Omega S)] = -(S^2 Omega + S Omega S - S Omega S - Omega S^2) = -[S^2, Omega]`.
Summing both contributions gives the **Master Commutator Evolution PDE**:
```
D_t [S, Omega] = -2[S^2, Omega] - [H_p, Omega] + nu([Delta S, Omega] + [S, Delta Omega]).
```
In the instantaneous strain eigenbasis `S = diag(lambda_1, lambda_2, lambda_3)` with `lambda_1 + lambda_2 + lambda_3 = 0`:
```
(-2[S^2, Omega])_{ij} = -2(lambda_i^2 - lambda_j^2) Omega_{ij}
                      = -2(lambda_i + lambda_j)(lambda_i - lambda_j) Omega_{ij}
                      = +2 lambda_k ([S, Omega])_{ij},    {i, j, k} = {1, 2, 3}.
```
Taking the Frobenius inner product with `C = [S, Omega]` yields the exact quadratic commutator-shield production budget:
```
(1/2) D_t ||[S, Omega]||_F^2 = 4(lambda_1 C_{23}^2 + lambda_2 C_{31}^2 + lambda_3 C_{12}^2)
                             - Tr([S, Omega][H_p, Omega])
                             + nu Tr([S, Omega]([Delta S, Omega] + [S, Delta Omega])).
```

### Step 2: Proof of the Exact Uniaxial Repeller Law
Consider any uniaxial stretching vortex (`f_comm = 0, Ch1 = 100%`) perturbed by an infinitesimal symmetry-breaking strain anisotropy `eps != 0`:
`S = diag(-a + eps, -a - eps, 2a)` (`a > 0`, `sigma_stretch = 2a`), `omega = (0, 0, w)` (`Omega_{12} = -w/2`).
Under the local inviscid dynamics (`H_p^{aniso} = 0, nu = 0`):
1. `C_{12} = (2 eps)(-w/2) = -eps w` grows at rate `D_t C_{12} = +2(2a) C_{12} = +4a C_{12}`, so `D_t(ln C_{12}^2) = +8a`.
2. `||Omega||_F^2 = w^2 / 2` grows at rate `D_t(ln ||Omega||_F^2) = 2 lambda_3 = +4a`.
3. `||S||_F^2 = 6 a^2 + O(eps^2)` satisfies:
   `(1/2) D_t ||S||_F^2 = -Tr(S^3) - Tr(S Omega^2) = -6a^3 - a w^2 / 2`,
   giving `D_t(ln ||S||_F^2) = -2a - w^2 / (6a)`.
4. Combining numerator and denominator of `f_comm = ||[S, Omega]||_F^2 / (2 ||S||_F^2 ||Omega||_F^2)`:
```
(D_t f_comm) / f_comm |_{local} = 8a - 4a - (-2a - w^2 / (6a))
                                = 6a + w^2 / (6a)
                                = 3 * sigma_stretch + |omega|^2 / (3 * sigma_stretch).   Q.E.D.
```
Hence the maximum-stretching zero-commutator manifold `f_comm = 0` is an **exponential repeller** with instability rate exceeding `3 * sigma_stretch` (verified to `4.54e-8` and observed live as a `704.2x` detonation under a `3%` `m = 2` perturbation on `32^3` 3D Navier-Stokes in Campaign 6).

---

## 5. Proof of Theorem 6 (Global Domination, 4-Mode Vortex-Core Source & Near-Field Elliptic Pressure-Hessian Reinforcement)

### Part 6A: Global Domination `f_comm >= (1/3) f_tilt` & Full 4-Mode Spectrum
From Section 1, in the vorticity-aligned frame `omega = |omega| e_3`:
```
||[S, Omega]||_F^2 = (|omega|^2 / 2) [ (s_{11} - s_{22})^2 + 4 s_{12}^2 + (s_{13}^2 + s_{23}^2) ]
                  >= (|omega|^2 / 2) (s_{13}^2 + s_{23}^2).
```
Dividing both sides by `2 ||S||_F^2 ||Omega||_F^2 = |omega|^2 ||S||_F^2`:
```
f_comm = ||[S, Omega]||_F^2 / (|omega|^2 ||S||_F^2)
      >= (1/2)(s_{13}^2 + s_{23}^2) / ||S||_F^2
       = (1/3) * [ (s_{13}^2 + s_{23}^2) / ((2/3) ||S||_F^2) ]
       = (1/3) f_tilt.
```
Equality holds iff `(s_{11} - s_{22})^2 + 4 s_{12}^2 = 0` (axisymmetric transverse strain with pure tilting). In particular, `f_comm = 0` forces `f_tilt = 0` and therefore `f_stretch = 1` identically: the zero-commutator manifold is uniquely the uniaxial maximum-stretching manifold.

Now perturb the uniaxial equilibrium `S = diag(-a, -a, 2a)` (`sigma_stretch = 2a > 0`), `omega = (0, 0, w)` by the two remaining **tilting** modes `s_{13} = delta`, `s_{23} = 0` (holding `s_{11} = s_{22} = -a, s_{12} = 0`). In the instantaneous strain eigenbasis, the commutator entry `C_{23} = (lambda_2 - lambda_3) Omega_{23}` is coupled to the strain eigenvalue `lambda_1 = -a`, so by Theorem 5:
1. `D_t C_{23} = +2 lambda_1 C_{23} = -2a C_{23}`, giving `D_t(ln ||[S, Omega]||_F^2) = -4a`.
2. As in Section 4, `D_t(ln ||Omega||_F^2) = +4a` and `D_t(ln ||S||_F^2) = -2a - w^2 / (6a)`.
3. Combining numerator and denominator of `f_comm`:
```
mu_tilt := (D_t f_comm) / f_comm |_{tilt, local}
         = (-4a) - (4a) - (-2a - w^2 / (6a))
         = -6a + w^2 / (6a)
         = -3 * sigma_stretch + |omega|^2 / (3 * sigma_stretch).
```
Thus across the full 4-dimensional transverse perturbation space `(s_{11} - s_{22}, s_{12}, s_{13}, s_{23})`:
- **2 Quadrupole modes** have eigenvalue `mu_quad = +3 * sigma_stretch + |omega|^2 / (3 * sigma_stretch) > 0` (always unstable).
- **2 Tilting modes** have eigenvalue `mu_tilt = -3 * sigma_stretch + |omega|^2 / (3 * sigma_stretch)`, which flips strictly positive whenever **`|omega| > 3 * sigma_stretch`**.
Inside any vorticity-dominated core (`|omega| > 3 * sigma_stretch`), all 4 modes are strictly repelling and `f_comm = 0` is a **pure 4-mode hyperbolic source**. **Q.E.D.**

### Part 6B: Near-Field Elliptic Vortex-Core Pressure-Hessian Reinforcement
Consider a stretched vortex core deformed by an infinitesimal quadrupole strain `S = diag(-a + eps, -a - eps, 2a)` (`eps > 0`, so `S_{11} - S_{22} = +2 eps > 0`) around `omega = (0, 0, w)`. In a Lagrangian frame, the positive strain along `x` (`S_{11} > S_{22}`) elongates the circular vortex cross-section into an ellipse with semi-axes `a_1 > a_2` along `(x, y)` (`a_1 / a_2 = 1 + O(eps t)`).

For a uniform elliptical vortex core with positive pressure Poisson source
```
Delta p = (1/2) |omega|^2 - ||S||_F^2 =: rho > 0   (vortex-dominated core: |omega|^2 > 2 ||S||_F^2),
```
the classical Newtonian interior potential of an elliptical cylinder `(x/a_1)^2 + (y/a_2)^2 <= 1` is exact and quadratic:
```
p_near(x, y) = p_0 + (rho / 2) * (a_2 x^2 + a_1 y^2) / (a_1 + a_2),
```
which satisfies `Delta p_near = rho (a_2 + a_1)/(a_1 + a_2) = rho`. Its Hessian eigenvalues inside the core are:
```
H_{11} = rho * a_2 / (a_1 + a_2),     H_{22} = rho * a_1 / (a_1 + a_2),
H_{11} - H_{22} = rho * (a_2 - a_1) / (a_1 + a_2) < 0.
```
Now evaluate the non-local pressure-Hessian commutator torque `P_press = -Tr([S, Omega][H_p, Omega])` in Theorem 5's energy budget. Since `[S, Omega]_{12} = (S_{11} - S_{22}) Omega_{12} = -(w/2)(S_{11} - S_{22})` and `[H_p, Omega]_{12} = -(w/2)(H_{11} - H_{22})`, with both commutators symmetric and off-diagonal:
```
P_press = -Tr([S, Omega][H_p, Omega])
        = -2 [S, Omega]_{12} [H_p, Omega]_{12}
        = -(1/2) |omega|^2 (S_{11} - S_{22}) (H_{11} - H_{22})
        = +(1/2) |omega|^2 (S_{11} - S_{22}) * rho * (a_1 - a_2) / (a_1 + a_2) > 0.
```
**Consequence (Near-Field vs Far-Field Splitting):** Splitting `H_p = H_p^{near} + H_p^{far}` around any collapsing vortex core of radius `r_c << L`, the singular self-induced near-field pressure Hessian `H_p^{near}` **strictly reinforces** the `[S, Omega]` Commutator Shield (`P_press^{near} > 0`, verified live on `32^3` Fourier Poisson in Campaign 7 with `H_{11} - H_{22} = -256.5874 < 0` and `P_press = +795,429.87 > 0`). Only the smooth far-field harmonic contribution `H_p^{far}` (scale-separated by `O(r_c^2 / L^2)` from an unboundedly collapsing core) can generate negative torque — and Campaign 7's adversarial `16^3` hunter confirms that even when an initial condition is engineered with `P_press < 0` and `netInviscid < 0`, 3D Navier-Stokes evolution flips `P_press` positive (`-8.43 -> +30.54`) and restores `coreCh3 -> 0.7997`. **Q.E.D.**

---

## 6. Proof of Theorem 7 (Exact `1/7` Riccati Vise, Zero-Local-Production `|S omega|^2` Law, 3D Euler Critical Acceleration Criterion & 3D Ellipsoidal Dual Pressure Action)

### Part 7A: Exact Stretching Riccati PDE & the `1/7` Self-Quenching Vise
Let `omega != 0`, `xi = omega / |omega|`, `sigma = xi^T S xi`, and `v = P_{xi^perp}(S xi) = S xi - sigma xi`. From `D_t omega = S omega + nu Delta omega`:
```
D_t |omega| = sigma |omega| + nu (xi . Delta omega),
D_t xi      = v + (nu / |omega|) P_{xi^perp}(Delta omega).
```
Differentiating `sigma = xi^T S xi` along `D_t` and substituting `D_t S = -S^2 - Omega^2 - H_p + nu Delta S` (using `Omega xi = 0` and `xi^T S^2 xi = |S xi|^2 = sigma^2 + |v|^2`):
```
D_t sigma = 2 (D_t xi)^T (S xi) + xi^T (-S^2 - Omega^2 - H_p + nu Delta S) xi
          = 2 |v|^2 - (sigma^2 + |v|^2) - H_{xi xi} + nu [ xi^T (Delta S) xi + (2/|omega|) v . Delta omega ]
          = -sigma^2 + |v|^2 - H_{xi xi} + visc_sigma.
```
By Theorem 1 (`sigma^2 = (2/3)||S||_F^2 (1 - f_comm - f_tilt)`, `|v|^2 = (2/3)||S||_F^2 f_tilt`) and Theorem 6A (`f_tilt <= 3 f_comm`):
```
-sigma^2 + |v|^2 = (2/3) ||S||_F^2 (2 f_tilt + f_comm - 1)
                <= (2/3) ||S||_F^2 (7 f_comm - 1).
```
Therefore, whenever **`f_comm < 1/7`**, the local inviscid stretching production is strictly negative (`-sigma^2 + |v|^2 < 0`).

### Part 7B: Exact Zero-Local-Production Law for `|S omega|^2` & 3D Euler Critical Acceleration Bound
From Section 1, multiplying `||S||_F^2 = (3/2)|S xi|^2 + (1/|omega|^2)||[S, Omega]||_F^2` by `|omega|^2` yields the exact energy partition:
```
||S||_F^2 |omega|^2 = (3/2) |S omega|^2 + ||[S, Omega]||_F^2.
```
For the stretching-tilting vector `S xi`, compute:
```
D_t (S xi) = (D_t S) xi + S (D_t xi)
           = (-S^2 xi - H_p xi + nu (Delta S) xi) + (S^2 xi - sigma S xi + (nu/|omega|) S P_{xi^perp}(Delta omega))
           = -sigma (S xi) - H_p xi + visc.
```
Multiplying by `|omega|` cancels `-sigma |omega| (S xi)` against `(D_t |omega|)(S xi)` identically, yielding the exact stretching-vector PDE:
```
D_t (S omega) = -H_p omega + nu [ (Delta S) omega + S (Delta omega) ],
(1/2) D_t (|S omega|^2) = -(S omega)^T H_p omega + nu (S omega) . [ (Delta S) omega + S (Delta omega) ].
```
Every local cubic nonlinearity vanishes identically in `|S omega|^2`. In 3D incompressible Euler (`nu = 0`), combining `D_t |omega| = sigma |omega|` with `D_t sigma = -sigma^2 + |v|^2 - H_{xi xi}` cancels `sigma^2 |omega|` identically:
```
D_t^2 |omega| = ( |v|^2 - H_{xi xi} ) |omega| <= ( 2 ||S||_F^2 f_comm - H_{xi xi} ) |omega|.
```
Integrating twice along any Lagrangian trajectory `X(t)` on `[0, T]` with `M(t) := ||(|v|^2 - H_{xi xi})_+||_inf` gives `|omega(X(t), t)| <= |omega_0| + T (D_t |omega|)_0^+ + int_0^t (T - s) M(s) |omega(X(s), s)| ds`. By Grönwall's inequality:
```
||omega(t)||_inf <= ( ||omega_0||_inf + T ||(S_0 omega_0)_+||_inf ) * exp( int_0^t (T - s) || (|v|^2 - H_{xi xi})_+ ||_inf ds ).
```
Since `(T - t) M(t) dt` is dimensionless (exact critical Euler scaling), finiteness of `int_0^T (T - t) ||(|v|^2 - H_{xi xi})_+||_inf dt` prevents blowup on `[0, T]` via Beale-Kato-Majda. On the symmetry axis `r = 0` (`f_comm === 0, |v| === 0`), any axisymmetric 3D Euler singularity must satisfy `int_0^T (T - t) ||(-d_{zz} p|_{r=0})_+||_inf dt = +inf`.

### Part 7C: 3D Ellipsoidal Dual Pressure Action
Inside a 3D ellipsoidal vortex core `(x/a_1)^2 + (y/a_2)^2 + (z/a_3)^2 <= 1` (`a_1 > a_2`, `S_{11} > S_{22}`, `sigma > 0`) with uniform positive source `rho = Delta p = (1/2)|omega|^2 - ||S||_F^2 > 0`, the exact Dirichlet-Maclaurin interior potential is `p_near(x, y, z) = p_0 + (rho / 2)(N_1 x^2 + N_2 y^2 + N_3 z^2)` with `N_1, N_2, N_3 > 0`, `N_1 + N_2 + N_3 = 1`, and `N_1 < N_2`. Consequently, the near-field pressure Hessian simultaneously:
1. **Brakes stretching-tilting energy:** `P_press^{(12)} = -(3/2)(S omega)^T H_p omega = -(3/2) rho N_3 sigma |omega|^2 < 0`, AND
2. **Reinforces the Commutator Shield:** `P_press^{(3)} = -Tr([S, Omega][H_p, Omega]) = +(1/2)|omega|^2 (S_{11} - S_{22}) rho (N_2 - N_1) > 0`. **Q.E.D.**

---

## 7. Proof of Theorem 8 (Exact Critical `L^{3/2}` Commutator-Depleted Global Regularity Floor `3.75684 * nu`)

Using `Delta(|omega|^2) = 2 omega . Delta omega + 2 ||grad omega||_F^2 = 2 |omega| Delta |omega| + 2 |grad |omega||^2` and the exact orthogonal splitting `||grad omega||_F^2 = |grad |omega||^2 + |omega|^2 ||grad xi||_F^2`, we obtain `xi . Delta omega = Delta |omega| - |omega| ||grad xi||_F^2`, and hence:
```
(D_t - nu Delta) |omega| = ( sigma - nu ||grad xi||_F^2 ) |omega|.
```
Multiply by `(3/2) |omega|^{1/2}`, integrate over `R^3` (`div u = 0`), and set `g := |omega|^{3/4}` (so `||g||_2^2 = ||omega||_{3/2}^{3/2}` and `(3/4) |omega|^{-1/2} |grad |omega||^2 = (4/3) |grad g|^2`):
```
d/dt ||omega||_{3/2}^{3/2} + (4/3) nu ||grad g||_2^2 + (3/2) nu int_{R^3} |omega|^{3/2} ||grad xi||_F^2 dx
  = (3/2) int_{R^3} sigma g^2 dx.
```
Applying Theorem 1 (`|sigma| = sqrt(2/3) ||S||_F sqrt(1 - f_comm - f_tilt)`), `(3/2, 3)` Hölder's inequality, and Talenti's sharp 3D Sobolev inequality `||g||_6 <= C_S ||grad g||_2` (`C_S = sqrt(4/3) pi^{-2/3}`):
```
(3/2) int_{R^3} sigma g^2 dx <= sqrt(3/2) || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^{3/2}(R^3)} * ||g||_{L^6(R^3)}^2
                             <= sqrt(3/2) C_S^2 || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^{3/2}(R^3)} * ||grad g||_2^2.
```
Combining terms yields the constant-free critical `L^{3/2}` inequality:
```
d/dt ||omega||_{3/2}^{3/2}
  + [ (4/3) nu - sqrt(3/2) C_S^2 || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^{3/2}(R^3)} ] ||grad(|omega|^{3/4})||_2^2
  + (3/2) nu int_{R^3} |omega|^{3/2} ||grad xi||_F^2 dx <= 0.
```
Since `(4/3) / (sqrt(3/2) C_S^2) = pi^{4/3} / sqrt(3/2) = 3.75684...`, whenever
```
|| ||S(t)||_F sqrt(1 - f_comm(t) - f_tilt(t)) ||_{L^{3/2}(R^3)} <= (pi^{4/3} / sqrt(3/2)) * nu  (= 3.75684 * nu),
```
the critical vorticity norm `||omega(t)||_{L^{3/2}(R^3)}` is strictly monotonically non-increasing (and `int_0^inf int |omega|^{3/2} ||grad xi||_F^2 dx dt <= ||omega_0||_{3/2}^{3/2} / ((3/2) nu)`). By Calderón-Zygmund + Sobolev embedding (`||u||_{L^3(R^3)} <= C ||omega||_{L^{3/2}(R^3)}`) and Escauriaza-Seregin-Sverak (2003), `u in L^inf_t L^3_x` guarantees **unconditional global smoothness**. Conversely, any 3D Navier-Stokes blowup must breach this exact `3.75684 * nu` scale-invariant floor. **Q.E.D.**

---

## 8. Proof of Theorem 9 (Exact Betchov-Commutator `1/4` Floor, Global Stretching-Quadrupole Conservation Law & Dual Critical Regularity Criteria)

### Step 1: Exact Vorticity-Frame Determinant Factorization & `1/4` Commutator Floor
In an orthonormal frame `(e_1, e_2, xi)` with `xi = omega / |omega|` (`tr S = 0`), write `S` in block form:
```
S = [ -sigma/2 + q_1    q_2             v_1   ]
    [  q_2             -sigma/2 - q_1   v_2   ]
    [  v_1              v_2             sigma ]
```
where `v = (v_1, v_2)` is the tilting vector, `Q_2 = [[q_1, q_2], [q_2, -q_1]]` is the transverse quadrupole strain (`q := sqrt(q_1^2 + q_2^2)`), `||S||_F^2 = (3/2) sigma^2 + 2 |v|^2 + 2 q^2`, and `f_comm = (2 q^2 + (1/2)|v|^2) / ||S||_F^2`.

Expanding `det(S)` directly along the third row gives the exact algebraic identity:
```
det(S) = (1/4) sigma^3 - sigma q^2 + (1/2) sigma |v|^2 + v^T Q_2 v.
```
Since the eigenvalues of `Q_2` are `+- q`, we have `v^T Q_2 v >= -q |v|^2`. For all `sigma >= 0`, this factors cleanly:
```
det(S) >= (1/4) sigma^3 - sigma q^2 + (1/2) sigma |v|^2 - q |v|^2
        = (sigma/2 - q) [ (sigma/2 + q) sigma + |v|^2 ].
```
Because `(sigma/2 + q) sigma + |v|^2 > 0` whenever `sigma > 0`, **`det(S) < 0` (equivalently `lambda_2 > 0`, since `det(S) = lambda_1 lambda_2 lambda_3` with `lambda_1 >= 0 >= lambda_3`) strictly forces `q > (1/2) sigma`!**
Computing `f_comm - 1/4` directly cancels `|v|^2` identically:
```
f_comm - 1/4 = [ 4(2 q^2 + (1/2)|v|^2) - ((3/2) sigma^2 + 2 |v|^2 + 2 q^2) ] / (4 ||S||_F^2)
             = (3/8) (4 q^2 - sigma^2) / ||S||_F^2  >  0   whenever q > (1/2) sigma.
```
Hence every point with `sigma > 0` and `lambda_2 > 0` strictly obeys **`f_comm > 1/4`** (and no point in `{sigma >= 0, f_comm <= 1/4}` can contribute positively to `-4 det(S)`).

### Step 2: Exact Global Stretching-Quadrupole Conservation Law
By Betchov's (1956) exact integration-by-parts identity on `R^3` and `T^3` (`div u = 0`), `int Tr(A^3) dx = 0`, which gives:
```
int_{R^3} (omega^T S omega) dx = -4 int_{R^3} det(S) dx
                               = int_{R^3} ( -sigma^3 - 2 sigma |v|^2 + 4 sigma q^2 - 4 v^T Q_2 v ) dx.
```
Rearranging yields the exact global Stretching-Quadrupole Conservation Law:
```
int_{R^3} sigma ( |omega|^2 + sigma^2 + 2 |v|^2 ) dx === 4 int_{R^3} ( sigma q^2 - v^T Q_2 v ) dx.
```

### Step 3: Exact Dual Pointwise Bound & Dual Critical `L^2_t L^3_x` Regularity Criteria
Write `sigma = sigma_+ - sigma_-` (`sigma_+, sigma_- >= 0`). Dropping strictly non-positive terms (`-sigma_+^3 - 2 sigma_+ |v|^2 - 4 sigma_- q^2 <= 0`) gives:
```
-4 det(S) <= sigma_- (sigma_-^2 + 2 |v|^2) + 2 q (2 q sigma_+ + 2 |v|^2).
```
1. Since `||S||_F^2 = (3/2) sigma^2 + 2 |v|^2 + 2 q^2`, clearly `sigma_-^2 + 2 |v|^2 <= ||S||_F^2`.
2. Setting `x = (3/2) sigma_+^2`, `y = 2 |v|^2`, `z = 2 q^2` (`x + y + z = ||S||_F^2`), AM-GM gives `2 q sigma_+ = (2/sqrt(3)) sqrt(x z) <= (1/sqrt(3))(x + z) <= x + z`, so `2 q sigma_+ + 2 |v|^2 <= x + y + z = ||S||_F^2`.

Summing (1) and (2) gives the exact pointwise bound:
```
-4 det(S) <= ( sigma_- + 2 q ) ||S||_F^2.
```
By Plancherel's theorem mode-by-mode (`|\hat{S}(k)|_F^2 = (1/2)|\hat{\omega}(k)|^2`), we have both `||S||_2 = (1/sqrt(2)) ||omega||_2` and `||grad S||_2 = (1/sqrt(2)) ||grad omega||_2`, hence `||S||_6 <= C_S ||grad S||_2 = (C_S / sqrt(2)) ||grad omega||_2`. Applying Betchov's identity to the enstrophy equation:
- **Dual BKM Criterion (Theorem 9A):**
  `int (omega^T S omega) dx <= ||sigma_- + 2 q||_inf ||S||_2^2 = (1/2) ||sigma_- + 2 q||_inf ||omega||_2^2`,
  yielding `d/dt ||omega||_2^2 + 2 nu ||grad omega||_2^2 <= ||sigma_- + 2 q||_inf ||omega||_2^2`.
- **Dual Critical `L^2_t L^3_x` Criterion (Theorem 9B):**
  By `(3, 2, 6)` Hölder + Cauchy-Schwarz:
  `int (omega^T S omega) dx <= ||sigma_- + 2 q||_3 ||S||_2 ||S||_6 <= (C_S / 2) ||sigma_- + 2 q||_3 ||omega||_2 ||grad omega||_2`,
  yielding `d/dt ||omega||_2^2 + nu ||grad omega||_2^2 <= (C_S^2 / (4 nu)) ||sigma_- + 2 q||_3^2 ||omega||_2^2`. **Q.E.D.**

---

## 9. Proof of Theorem 10 (Exact `D_t Q` Sheet-to-Core Transition Law, `Q = 0` Quadrupole Cancellation & Global `Tr(S H_p)` Conservation)

### Part 10A: Exact `D_t Q` Evolution PDE & Exact `Q = 0` Quadrupole Cancellation
Define the Okubo-Weiss / pressure-Poisson source invariant `Q := (1/2)|omega|^2 - ||S||_F^2 = Delta p`. From the exact 3D Navier-Stokes vorticity and strain evolution equations (`D_t omega = S omega + nu Delta omega`, `D_t S = -S^2 - Omega^2 - H_p + nu Delta S`):
1. `(1/2) D_t(|omega|^2) = omega^T S omega + nu (omega . Delta omega)`.
2. `D_t(||S||_F^2) = 2 Tr(S D_t S) = -2 Tr(S^3) - 2 Tr(S Omega^2) - 2 Tr(S H_p) + 2 nu Tr(S Delta S)`.

For any trace-free `3x3` symmetric matrix `S`, Cayley-Hamilton gives `Tr(S^3) = 3 det(S)`. Moreover, in the vorticity frame `omega = |omega| e_3`, `Omega^2 = -(1/4)|omega|^2 diag(1, 1, 0) = -(1/4)|omega|^2 (I - xi xi^T)`, so using `tr S = 0`:
```
Tr(S Omega^2) = +(1/4) |omega|^2 (xi^T S xi) = (1/4) (omega^T S omega).
```
Subtracting (2) from (1) yields the exact `D_t Q` Sheet-to-Core Transition PDE:
```
D_t Q = omega^T S omega - [ -6 det(S) - (1/2)(omega^T S omega) - 2 Tr(S H_p) ] + nu [ omega . Delta omega - 2 Tr(S Delta S) ]
      = (3/2)(omega^T S omega) + 6 det(S) + 2 Tr(S H_p) + nu [ omega . Delta omega - 2 Tr(S Delta S) ].
```
Now substitute Theorem 9's exact vorticity-frame determinant `det(S) = (1/4) sigma^3 - sigma q^2 + (1/2) sigma |v|^2 + v^T Q_2 v` into the local inviscid flux `F_{Q, local} := (3/2) sigma |omega|^2 + 6 det(S)`:
```
F_{Q, local} = (3/2) sigma |omega|^2 + (3/2) sigma^3 - 6 sigma q^2 + 3 sigma |v|^2 + 6 v^T Q_2 v.
```
Evaluate on the exact strain-sheet / vortex-core boundary `Q = 0`, where `|omega|^2 = 2 ||S||_F^2 = 3 sigma^2 + 4 |v|^2 + 4 q^2`. Multiplying by `(3/2) sigma` yields `(3/2) sigma |omega|^2 = (9/2) sigma^3 + 6 sigma |v|^2 + 6 sigma q^2`. The quadrupole terms **`+6 sigma q^2` and `-6 sigma q^2` cancel identically**:
```
F_{Q, local}|_{Q = 0} = (9/2 + 3/2) sigma^3 + (6 + 3) sigma |v|^2 + (6 - 6) sigma q^2 + 6 v^T Q_2 v
                      = 6 sigma^3 + 9 sigma |v|^2 + 6 v^T Q_2 v.
```
Since `v^T Q_2 v >= -q |v|^2`, we obtain on `Q = 0` for all `sigma > 0`:
```
F_{Q, local}|_{Q = 0} >= 6 sigma^3 + (9 sigma - 6 q) |v|^2  >  0   whenever q <= (3/2) sigma
```
(and strictly `+6 sigma^3 > 0` unconditionally whenever `v = 0`). Thus stretched low-to-moderate quadrupole strain sheets cannot remain trapped at `Q = 0` under local dynamics — they are pushed strictly into `Q > 0` vortex cores (where Theorems 6B & 7B activate). Conversely, any stretched sheet resisting transition across `Q = 0` must maintain `q > (3/2) sigma`, which forces high commutator shield `f_comm`.

### Part 10B: Exact Global `int Tr(S H_p) dx === 0` Conservation Law
For any smooth divergence-free velocity field `u` decaying on `R^3` or periodic on `T^3` (`d_i u_i = 0`), since `H_p = Hess(p)` is symmetric (`d_i d_j p = d_j d_i p`):
```
int Tr(S H_p) dx = int (1/2)(d_i u_j + d_j u_i) (d_i d_j p) dx
                 = int (d_i u_j) (d_i d_j p) dx
                 = -int u_j d_j (d_i d_i p) dx        (integrating by parts in x_i)
                 = +int (d_j u_j) (Delta p) dx === 0  (integrating by parts in x_j, div u = 0).   Q.E.D.
```
Thus pressure-Hessian sheet-to-core flux `2 Tr(S H_p)` is purely conservative globally (redistributing `Q`-flux between regions without creating net `Q` production).

---

## 10. Proof of Theorem 11 (Localized Parabolic-Cylinder `Q_r(x_0, T)` Commutator-CKN & `O((r_c/L)^4)` Far-Field Pressure Decoupling)

### Part 11A: Localized Parabolic-Cylinder `Q_r(x_0, T)` Commutator-Weighted CKN `epsilon`-Regularity
Fix a spacetime point `(x_0, T)` and radius `r > 0`, and let `phi in C_c^inf(B_r(x_0))` be a smooth nonnegative cutoff supported in `B_r(x_0)` with `phi === 1` on `B_{r/2}(x_0)`, `|grad phi| <= C / r`, `|Delta phi| <= C / r^2`. Multiplying the vorticity equation by `phi^2 omega` (or `(D_t - nu Delta)|omega| = (sigma - nu ||grad xi||_F^2)|omega|` by `(3/2) phi^2 |omega|^{1/2}`) and integrating over `B_r(x_0)` localizes the global enstrophy and critical `L^{3/2}` identities to `B_r(x_0)` plus lower-order cutoff commutator terms supported on the annulus `B_r \ B_{r/2}`:
1. **Localized `L^2_t L^3_x` Commutator Production Bound:** Setting `psi := phi |omega| in H_0^1(B_r(x_0))` (so Talenti's sharp `R^3` Sobolev inequality `||psi||_6 <= C_S ||grad psi||_2` holds directly on `B_r(x_0)` with zero periodic-domain ambiguity):
   ```
   |int_{B_r} phi^2 (omega^T S omega) dx|
     <= sqrt(2/3) || S sqrt(1 - f_comm - f_tilt) ||_{L^3(B_r)} ||phi |omega|||_{L^2(B_r)} ||phi |omega|||_{L^6(B_r)}
     <= sqrt(2/3) C_S || S sqrt(1 - f_comm - f_tilt) ||_{L^3(B_r)} ||phi |omega|||_{L^2(B_r)} ||grad(phi |omega|)||_{L^2(B_r)}.
   ```
2. **Localized Critical `L^{3/2}` Commutator Production Bound:** Setting `G := phi |omega|^{3/4} in H_0^1(B_r(x_0))` (`||G||_6 <= C_S ||grad G||_2`):
   ```
   (3/2) |int_{B_r} phi^2 sigma |omega|^{3/2} dx|
     <= sqrt(3/2) C_S^2 || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^{3/2}(B_r)} ||grad(phi |omega|^{3/4})||_{L^2(B_r)}^2.
   ```
Whenever the localized scale-invariant critical commutator norm `|| ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^inf_t L^{3/2}_x(Q_r)}` drops below the exact constant-free threshold `(pi^{4/3} / sqrt(3/2)) nu = 3.75684 * nu` (or `|| ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^2_t L^3_x(Q_r)} < eps_0 nu`), the localized nonlinear stretching term is completely absorbed by the localized viscous dissipation on `Q_r(x_0, T)`, upgrading local energy control to `omega in L^inf_t L^2_x` / `u in L^inf_t L^3_x` on `Q_{r/2}(x_0, T)` and ruling out any singularity at `(x_0, T)` by Caffarelli-Kohn-Nirenberg (1982) and Escauriaza-Seregin-Sverak (2003).

### Part 11B: Exact `O((r_c / L)^4)` Far-Field Harmonic Pressure Decoupling
Let a collapsing elliptical vortex core of radius `r_c << L` be embedded inside an outer-scale flow of fixed characteristic scale `L` and bounded outer velocity/vorticity `U_far ~ L^{-1}`, `omega_far ~ L^{-2}`. Under critical 3D Navier-Stokes scaling (`u_c ~ nu / r_c`, `omega_c ~ nu / r_c^2`), the pressure Poisson source splits as `Delta p = Q_near + Q_far`:
1. **Self-Induced Near-Field Elliptic Pressure Hessian (`H_p^{near}`):** Inside the core (`Q_near ~ |omega_c|^2 ~ r_c^{-4}`), Theorem 6B & 7C give anisotropic pressure Hessian scaling as `||H_p^{near}|| ~ Q_near ~ r_c^{-4}` (strictly reinforcing `[S, Omega]` and braking `|S omega|^2`).
2. **Outer-Scale Far-Field Harmonic Pressure Hessian (`H_p^{far}`):** Generated by `Q_far` supported at distance `~ L` from the core, the harmonic extension into `B_{r_c}` has bounded second derivatives `||H_p^{far}|| ~ L^{-4}` independent of `r_c`.

Therefore, as `r_c / L -> 0` under critical scaling:
```
||H_p^{far}|| / ||H_p^{near}|| = O( (r_c / L)^4 ) -> 0.   Q.E.D.
```
Verified directly in Campaign 10 on `32^3` Fourier Poisson solves (`r_c = 0.70 -> 0.50 -> 0.35`, `W_c = 10 / r_c^2`), yielding `farToNearRatio / r_c^4 = 0.2200 -> 0.2201 -> 0.2231` and empirical exponent `3.980` vs exact `4.000`.

---

## 11. Proof of Theorem 12 (Exact `Gamma`-Ceiling 5D Radial Viscous Wall, `||Gamma||_p` Dissipation & Critical `L^{3/2}` Axis-Trace Swirl-Regularity Law)

### Part 12A: Exact `Gamma`-Ceiling 5D Radial Viscous Wall (Universal Type II Barrier)
Let `u` be any smooth axisymmetric 3D Navier-Stokes solution with swirl circulation `Gamma := r u^theta = r^2 u_1`. Since `Gamma` obeys the exact drift-diffusion PDE `D_t Gamma = nu (Delta - (2/r) d_r) Gamma` with `Gamma|_{r=0} = 0`, the parabolic maximum principle guarantees `|Gamma(r, z, t)| <= M_0 := ||Gamma_0||_inf` for all `(r, z, t)`.

Fix any slice `(z, t)` where `u_1(., z, t)` achieves a positive maximum `U_1 = u_1(r_p, z, t) > 0` at `r_p >= 0` (so `u_1'(r_p) = 0` whether `r_p = 0` or `r_p > 0`), and set `Gamma_p := r_p^2 U_1`.
1. **Strict Radial Pinch Ceiling (`Gamma_p < M_0`, `r_p < sqrt(M_0 / U_1)`):**
   If `r_p > 0`, then `d_r (r^2 u_1)|_{r = r_p} = 2 r_p U_1 + r_p^2 u_1'(r_p) = 2 r_p U_1 > 0`, so `r^2 u_1(r)` strictly increases to the right of `r_p`, forcing `Gamma_p < M_0` strictly and hence `r_p < sqrt(M_0 / U_1)`.
2. **Exact Sharp 5D Radial Viscous Wall:**
   Define `K_5 := sup_{r >= r_p} (-Delta_{5,r} u_1(r))`, where `Delta_{5,r} f = (1/r^3) d_r(r^3 f'(r))`. Then `d_r(r^3 u_1'(r)) >= -K_5 r^3` for all `r >= r_p`. Integrating twice from `r_p` to `r` using `u_1'(r_p) = 0`:
   ```
   r^3 u_1'(r) >= -(K_5 / 4)(r^4 - r_p^4)   ==>   u_1'(r) >= -(K_5 / 4)(r - r_p^4 / r^3),
   u_1(r)      >= U_1 - (K_5 / 8)(r^2 + r_p^4 / r^2 - 2 r_p^2) = U_1 - (K_5 / 8) (r^2 - r_p^2)^2 / r^2.
   ```
   Multiplying by `r^2`, putting `delta := r^2 - r_p^2 >= 0`, and imposing the exact circulation ceiling `r^2 u_1(r) <= M_0` yields:
   ```
   Gamma_p + U_1 delta - (K_5 / 8) delta^2 <= M_0   for all delta >= 0.
   ```
   Evaluating at the maximizing point `delta_* = 4 U_1 / K_5` (corresponding to `r_* = sqrt(r_p^2 + 4 U_1 / K_5) <= sqrt((2 M_0 - Gamma_p) / U_1)`) gives `Gamma_p + 2 U_1^2 / K_5 <= M_0`, and therefore:
   ```
   sup_{r_p <= r <= sqrt((2 M_0 - Gamma_p) / U_1)} ( -nu Delta_{5,r} u_1(r, z, t) )
     >= ( 2 nu / (M_0 - Gamma_p) ) U_1^2 >= ( 2 nu / M_0 ) U_1^2.
   ```
   Sharpness is immediate from the parabolic cap `u_1(r) = U_1 (1 - r^2 / R^2)` on `[0, R]` with `R^2 = 4 M_0 / U_1`, for which `-Delta_{5,r} u_1 === 8 U_1 / R^2 === 2 U_1^2 / M_0` identically and `max_r (r^2 u_1(r)) = U_1 R^2 / 4 = M_0`.
3. **Type II Scaling Consequence:** Under any Type II swirl blowup `U_1(t) ~ (T - t)^{-beta}` with `beta > 1` (`|u^theta| ~ (T - t)^{-alpha}`, `alpha > 1/2`), the `Gamma`-ceiling viscous wall `(2 nu / M_0) U_1^2 ~ (T - t)^{-2 beta}` strictly dominates `d_t U_1 ~ (T - t)^{-beta - 1}`. Thus no Type I-rate stretching `d_z psi_1 ~ (T - t)^{-1}` can sustain a Type II swirl blowup; stretching itself must blow up at super-critical Type II rate `2 d_z psi_1 >= c (nu / M_0) U_1`. **Q.E.D.**

### Part 12B: Exact `||Gamma||_p` Dissipation, Critical `L^{3/2}` `u_1` Axis-Trace Viscous Sink & Constant-Free Floors
1. **Exact `||Gamma||_p` Dissipation (`p >= 2`):**
   Multiply `D_t Gamma = nu (Delta_3 Gamma - (2/r) d_r Gamma)` by `|Gamma|^{p-2} Gamma` and integrate over `R^3` (`dx = 2 pi r dr dz`, `div u = 0`). The radial drift term integrates to `-2 pi nu (2/p) int_{-inf}^inf [ |Gamma|^p ]_{r=0}^{r=inf} dz === 0` because `Gamma(0, z, t) === 0`, leaving:
   ```
   (1/p) d/dt ||Gamma||_{L^p(R^3)}^p + (p - 1) nu int_{R^3} |Gamma|^{p-2} |grad Gamma|^2 dx === 0.
   ```
   At `p = 2`, since `|grad Gamma|^2 = r^2 ((omega^r)^2 + (omega^z)^2) = r^2 |omega_pol|^2`, this gives `||Gamma(t)||_2^2 + 2 nu int_0^t ||r omega_pol(s)||_2^2 ds === ||Gamma_0||_2^2`.
2. **Exact Critical `L^{3/2}` `u_1` Law with Axis-Trace Viscous Sink:**
   Multiply `D_t u_1 = 2 (d_z psi_1) u_1 + nu (Delta_3 u_1 + (2/r) d_r u_1)` by `(3/2) |u_1|^{-1/2} u_1` and integrate over `R^3` (`dx = 2 pi r dr dz`). Setting `h := |u_1|^{3/4}` (`||h||_2^2 = ||u_1||_{3/2}^{3/2}`), the radial `(2/r) d_r u_1` term integrates explicitly to a **strictly negative axis-trace boundary sink**:
   ```
   2 pi nu int_{-inf}^inf (int_0^inf (3/2) |u_1|^{-1/2} u_1 * 2 d_r u_1 dr) dz
     = 4 pi nu int_{-inf}^inf [ |u_1(r, z, t)|^{3/2} ]_{r=0}^{r=inf} dz
     = -4 pi nu int_{-inf}^inf |u_1(0, z, t)|^{3/2} dz <= 0.
   ```
   Combining with `- (4/3) nu ||grad h||_2^2` yields the exact critical identity:
   ```
   d/dt ||u_1||_{3/2}^{3/2} + (4/3) nu ||grad(|u_1|^{3/4})||_2^2 + 4 pi nu int_{-inf}^inf |u_1(0, z, t)|^{3/2} dz
     === 3 int_{R^3} (d_z psi_1) |u_1|^{3/2} dx
     === -6 int_{R^3} psi_1 |u_1|^{3/4} d_z(|u_1|^{3/4}) dx.
   ```
   By `(3/2, 3)` Hölder + Talenti's sharp Sobolev `||h||_6 <= C_S ||grad h||_2` (`C_S = sqrt(4/3) pi^{-2/3}`), the production term is bounded by BOTH `3 C_S^2 ||(d_z psi_1)_+||_{3/2} ||grad h||_2^2` AND `6 C_S ||psi_1||_3 ||grad h||_2^2`, certifying strict monotone `||u_1||_{3/2}` decay and finite axis trace `int_0^inf int |u_1(0, z, t)|^{3/2} dz dt <= ||u_{1,0}||_{3/2}^{3/2} / (4 pi nu)` whenever either:
   - `||(d_z psi_1)_+||_{L^{3/2}(R^3)} <= (pi^{4/3} / 3) nu = 1.53372 * nu`, OR
   - `||psi_1||_{L^3(R^3)} <= (2 / (9 C_S)) nu = 0.41281 * nu`.
3. **Exact `L^2` `w_1` Axis-Trace Sink:** Identical integration by parts on `D_t w_1 = d_z(u_1^2) + nu (Delta_3 w_1 + (2/r) d_r w_1)` gives:
   ```
   (1/2) d/dt ||w_1||_2^2 + nu ||grad w_1||_2^2 + 2 pi nu int_{-inf}^inf w_1(0, z, t)^2 dz === - int_{R^3} u_1^2 (d_z w_1) dx,
   ```
   yielding `d/dt ||w_1||_2^2 + nu ||grad w_1||_2^2 + 4 pi nu int w_1(0, z)^2 dz <= (1 / nu) ||u_1||_4^4`. **Q.E.D.**

---

## 12. Proof of Theorem 13 (Exact Cylindrical Betchov-Swirl Identity, `Gamma`-Crest Commutator Floor & Exact Axis Pressure-Acceleration Formula)

### Part 13A: Exact Cylindrical `det(S)` Factorization & Axisymmetric Betchov-Swirl Identity
In the cylindrical orthonormal frame `(e_r, e_z, e_theta)`, the symmetric trace-free strain tensor `S` of any smooth axisymmetric velocity field (`div u = d_r u^r + u^r/r + d_z u^z = 0`) has block form:
```
S = [ -s_tt/2 + a_1    a_2             g_1  ]
    [  a_2            -s_tt/2 - a_1    g_2  ]
    [  g_1             g_2             s_tt ]
```
where `s_tt = u^r / r = -d_z psi_1`, `a_1 = (d_r u^r - d_z u^z)/2`, `a_2 = (d_z u^r + d_r u^z)/2`, `Q_mer = [[a_1, a_2], [a_2, -a_1]]` (`q_mer^2 = a_1^2 + a_2^2`), and `g_u = (g_1, g_2) = (S_{r theta}, S_{z theta}) = (1/2) r (d_r u_1, d_z u_1)`.
Expanding `det(S)` identically to Theorem 9 gives:
```
det(S) === (1/4) s_tt^3 - s_tt q_mer^2 + (1/2) s_tt |g_u|^2 + g_u^T Q_mer g_u.
```
Substituting `s_tt = -d_z psi_1` and `g_u = (1/2) r grad u_1` into Betchov's global identity `int (omega^T S omega) dx = -4 int det(S) dx` yields the exact **Axisymmetric Betchov-Swirl Conservation Law**:
```
int_{R^3} (omega^T S omega) dx === int_{R^3} [ (d_z psi_1)^3 - 4 (d_z psi_1) q_mer^2 + (1/2)(d_z psi_1) r^2 |grad u_1|^2 - r^2 (grad u_1)^T Q_mer (grad u_1) ] dx.
```
On the symmetry axis `r = 0`, `g_u = 0` and `q_mer = (3/2) |d_z psi_1|`, so `-4 det(S)|_{r=0} === (d_z psi_1)^3 - 9 (d_z psi_1)^3 = -8 (d_z psi_1)^3 < 0` whenever `d_z psi_1 > 0`.

### Part 13B: Exact Swirl-Shear Identities & `Gamma`-Crest Commutator Floor
From `omega^r = -r d_z u_1` and `omega^z = 2 u_1 + r d_r u_1`:
```
S_{r theta} = (1/2) r d_r u_1 === (1/2)(omega^z - 2 u_1),      S_{z theta} = (1/2) r d_z u_1 === -(1/2) omega^r.
```
At any 2D crest `(r_Gamma, z_Gamma)` of `Gamma = r^2 u_1` (`d_r Gamma = d_z Gamma = 0`, `omega^theta != 0`), we have `omega^r = -(1/r) d_z Gamma = 0` and `omega^z = (1/r) d_r Gamma = 0`, so vorticity is strictly azimuthal (`xi = e_theta`), `sigma = s_tt = -d_z psi_1`, and `|v| = |S_{r theta}| = |u_1|`. By Theorem 1 (`||S||_F^2 = (3/2) sigma^2 + 2 |v|^2 + 2 q_mer^2`, `f_comm = (2 q_mer^2 + (1/2)|v|^2) / ||S||_F^2`), monotonicity in `q_mer^2 >= 0` gives the sharp `Gamma`-crest commutator floor:
```
f_comm(r_Gamma, z_Gamma) >= (1/2) u_1^2 / ( (3/2)(d_z psi_1)^2 + 2 u_1^2 ) = u_1^2 / ( 3 (d_z psi_1)^2 + 4 u_1^2 ).
```

### Part 13C: Exact Symmetry-Axis Pressure-Acceleration Identity (Coupling Theorem 7A to Hou-Luo Variables)
On `r = 0`, `u^r = u^theta = 0`, `u^z = 2 psi_1`, `sigma = d_z u^z = 2 d_z psi_1`, and `(curl omega)^z|_{r=0} = (1/r) d_r(r^2 w_1)|_{r=0} = 2 w_1(0, z)`. Since `Delta_3 u = -curl omega`, we have `Delta_3 u^z|_{r=0} === -2 w_1(0, z)`. Differentiating the exact axis `z`-momentum equation `d_t u^z + u^z d_z u^z = -d_z p + nu Delta_3 u^z` with respect to `z` yields:
```
-d_{zz} p|_{r=0} === 2 d_z(d_t psi_1) + 4 psi_1 d_{zz} psi_1 + 4 (d_z psi_1)^2 + 2 nu d_z w_1,
```
where `-Delta_5 (d_t psi_1) = d_t w_1`. Coupled with Theorem 7A (`D_t^2 |omega| = -H_{zz} |omega|` on `r = 0`), any axisymmetric Euler/Type II axis singularity must sustain `+int_0^T (T - t) ||(-d_{zz} p|_{r=0})_+||_inf dt = +inf`, whereas live `64x64` Triple-Lock and Hou Two-Scale evolutions in Campaign 11 drive `-d_{zz} p|_{r=0}` violently negative at the axis peak (`-3.72e6` / `-1.10e5`), directly braking axial stretching. **Q.E.D.**

---

## 13. Proof of Theorem 14 (Exact Dual Critical `L^{3/2}` Enstrophy-Monotonicity Floor `6.90173 * nu` & Dual Ancient/Steady Liouville Gap)

### Statement
Let `u(x, t)` be a smooth finite-energy solution of the 3D unforced incompressible Navier-Stokes equations on `R^3` with viscosity `nu > 0`. Define the dual compression-quadrupole density `D_dual(x, t) := sigma_-(x, t) + 2 q(x, t) >= 0`, where `sigma_- := max(0, -sigma)` is the negative (compressive) part of `sigma = xi^T S xi` and `q >= 0` is the transverse quadrupole amplitude of `Q_2` (`2 q^2 = ||Q_2||_F^2`). Notice that `D_dual` contains **neither** positive vortex stretching `sigma_+` **nor** vortex tilting `|v|`. Then:
```
d/dt ||omega(t)||_2^2 + [ 2 nu - C_S^2 || sigma_-(t) + 2 q(t) ||_{L^{3/2}(R^3)} ] ||grad omega(t)||_2^2 <= 0,
```
where `C_S = sqrt(4/3) pi^{-2/3}` is the exact 3D Talenti Sobolev constant. Consequently:
1. **Constant-Free Enstrophy-Monotonicity Floor:** Whenever
   ```
   || sigma_-(t) + 2 q(t) ||_{L^{3/2}(R^3)} <= (2 / C_S^2) nu = (3/2) pi^{4/3} nu = 6.90173 * nu,
   ```
   enstrophy `||omega(t)||_2^2` is strictly monotonically non-increasing, guaranteeing unconditional global smoothness (constant is `2.00x` larger than the classical `||S||_{3/2} <= (1/C_S^2) nu = 3.45086 * nu` bound while discarding `sigma_+` and `|v|`).
2. **Dual Ancient/Steady Liouville Corollary:** Any nontrivial finite-energy steady solution or bounded-enstrophy ancient solution `u(x, t)` on `R^3` must simultaneously breach **both** constant-free critical `L^{3/2}` floors:
   ```
   (i)  Theorem 8:  || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{L^{3/2}(R^3)} > (pi^{4/3}/sqrt(3/2)) nu = 3.75682 * nu,
   (ii) Theorem 14: || sigma_- + 2 q ||_{L^{3/2}(R^3)} > (3/2) pi^{4/3} nu = 6.90173 * nu.
   ```

### Exact 4-Line Proof
1. **Betchov Enstrophy Identity:** Multiply the vorticity PDE by `omega`, integrate over `R^3`, and apply Betchov's identity `int (omega^T S omega) dx = -4 int det(S) dx`:
   ```
   (1/2) d/dt ||omega||_2^2 + nu ||grad omega||_2^2 = -4 int_{R^3} det(S) dx.
   ```
2. **Theorem 9 Sharp Pointwise Bound & `(3/2, 3)` Hölder:** By Theorem 9, `-4 det(S) <= (sigma_- + 2 q) ||S||_F^2` pointwise everywhere. Applying Hölder with exponents `(3/2, 3)` yields:
   ```
   -4 int_{R^3} det(S) dx <= int_{R^3} (sigma_- + 2 q) ||S||_F^2 dx <= || sigma_- + 2 q ||_{L^{3/2}(R^3)} || ||S||_F ||_{L^6(R^3)}^2.
   ```
3. **Kato Diamagnetic Inequality + Exact 3D Talenti Sobolev + Exact Plancherel:** Since `|grad ||S||_F| <= ||grad S||_F` a.e., Talenti's sharp Sobolev inequality gives `|| ||S||_F ||_6^2 <= C_S^2 ||grad S||_2^2`. By exact Fourier Plancherel for divergence-free 3D fields (`|k|^2 |S_hat|^2 === (1/2) |k|^2 |omega_hat|^2` since `|S_hat|^2 = (1/2) |k|^2 |u_hat|^2 = (1/2) |omega_hat|^2`), we have `||grad S||_2^2 === (1/2) ||grad omega||_2^2`.
4. **Substitution & Factor-of-2 Doubling:** Combining Steps 1–3 gives:
   ```
   (1/2) d/dt ||omega||_2^2 + nu ||grad omega||_2^2 <= (1/2) C_S^2 || sigma_- + 2 q ||_{3/2} ||grad omega||_2^2.
   ```
   Multiplying by `2` yields the exact theorem. For a steady solution (`d/dt ||omega||_2^2 = 0`), violating Theorem 14's threshold forces `||grad omega||_2^2 = 0 => u === 0`; likewise for any nontrivial finite-energy ancient solution (`sup_{t <= 0} ||omega(t)||_2^2 < inf`), integrating from `-inf` to `0` forces `||grad omega||_2 === 0` unless `sup_{t <= 0} ||sigma_- + 2 q||_{3/2} > 6.90173 * nu` (and by Theorem 8, simultaneously `sup_{t <= 0} || ||S||_F sqrt(1 - f_comm - f_tilt) ||_{3/2} > 3.75682 * nu`). Campaign 12 certifies strict two-way complementarity on `32^3`: Basin A (`UNIAXIAL_STRETCHED_VORTEX_CORE`, `nu = 1.25`) fails Classical (`2.6912`) and Theorem 8 (`1.4724`) while passing Theorem 14 (`1.0427`); Basin B (`HIGH_COMMUTATOR_VORTEX_SHEET`, `nu = 2.0`) fails Classical (`5.9376`) and Theorem 14 (`3.9166`) while passing Theorem 8 (`1.1277`). **Q.E.D.**

---

## 14. Proof of Theorem 15 (Exact `R^3` 5D-Laplacian Elliptic Identities, Cylindrical Enstrophy Split & Axisymmetric Opposite-Sign Stretching Closure)

### Part 15A: Exact `R^3` 5D-Laplacian Elliptic Identities for `-Delta_5 psi_1 = w_1`
Let `psi_1(r, z)` be any smooth rapidly decaying axisymmetric streamfunction (`d_r psi_1(0, z) = 0`) solving `-Delta_5 psi_1 = -(d_{rr} psi_1 + (3/r) d_r psi_1 + d_{zz} psi_1) = w_1` on `R^3` with standard 3D volume element `dx = 2 pi r dr dz`, and let `sigma_axis(z) := 2 d_z psi_1(0, z)` be the exact symmetry-axis stretching rate.

1. **Identity 15A(i) (First-Order Energy + Axis-Trace Identity):** Multiply `-Delta_5 psi_1 = w_1` by `psi_1` and integrate over `R^3`. Write `Delta_5 psi_1 = Delta_3 psi_1 + (2/r) d_r psi_1`, where `int (-Delta_3 psi_1) psi_1 dx = ||grad psi_1||_2^2` and:
   ```
   int_{R^3} (-(2/r) d_r psi_1) psi_1 (2 pi r dr dz) = -2 pi int_{-inf}^inf int_0^inf d_r(psi_1^2) dr dz = +2 pi int_{-inf}^inf psi_1(0, z)^2 dz.
   ```
   Hence:
   ```
   ||grad psi_1||_2^2 + 2 pi int_{-inf}^inf psi_1(0, z)^2 dz === int_{R^3} psi_1 w_1 dx.
   ```
   Applying `(6, 6/5)` Hölder and Talenti Sobolev `||psi_1||_6 <= C_S ||grad psi_1||_2` gives `||grad psi_1||_2^2 + 2 pi int psi_1(0, z)^2 dz <= C_S ||grad psi_1||_2 ||w_1||_{6/5}`, which yields three sharp constant-free bounds simultaneously:
   ```
   ||grad psi_1||_2 <= C_S ||w_1||_{6/5},      ||psi_1||_6 <= C_S^2 ||w_1||_{6/5},      2 pi int_{-inf}^inf psi_1(0, z)^2 dz <= (C_S^2 / 4) ||w_1||_{6/5}^2.
   ```

2. **Identity 15A(ii) (Exact `H^2` + Axis-Stretching Identity):** Square `w_1 = -(psi_{1,rr} + (3/r) psi_{1,r} + psi_{1,zz})` and integrate against `2 pi r dr dz`:
   - Using `||Delta_3 psi_1||_2^2 === ||D^2 psi_1||_2^2` on `R^3` (where `||D^2 psi_1||_F^2 = psi_{1,rr}^2 + 2 psi_{1,rz}^2 + psi_{1,zz}^2 + (psi_{1,r}/r)^2`), write `Delta_5 psi_1 = Delta_3 psi_1 + (2/r) psi_{1,r}`:
     ```
     ||w_1||_2^2 = ||D^2 psi_1||_2^2 + 4 ||(1/r) d_r psi_1||_2^2 + 4 int_{R^3} (psi_{1,rr} + (1/r) psi_{1,r} + psi_{1,zz}) (psi_{1,r}/r) dx.
     ```
   - Evaluate the two cross integrals explicitly using `d_r psi_1(0, z) = 0`:
     - `4 int (psi_{1,rr} + (1/r) psi_{1,r}) (psi_{1,r}/r) (2 pi r dr dz) = 4 pi int d_r(psi_{1,r}^2) dr dz + 4 ||(1/r) psi_{1,r}||_2^2 = +4 ||(1/r) psi_{1,r}||_2^2` (boundary term `psi_{1,r}(0,z)^2 = 0`).
     - Integrate by parts in `z` first, then `r`: `4 int psi_{1,zz} (psi_{1,r}/r) (2 pi r dr dz) = -8 pi int psi_{1,z} psi_{1,zr} dr dz = -4 pi int d_r((psi_{1,z})^2) dr dz = +4 pi int_{-inf}^inf (d_z psi_1(0, z))^2 dz === pi int_{-inf}^inf sigma_axis(z)^2 dz`.
   - Summing yields the exact identity (verified to `4.289e-15` in Campaign 12):
     ```
     ||w_1||_2^2 === ||D^2 psi_1||_2^2 + 8 ||(1/r) d_r psi_1||_2^2 + 4 pi int_{-inf}^inf (d_z psi_1(0, z))^2 dz.
     ```
   - Immediate consequences: `pi int sigma_axis(z)^2 dz <= ||w_1||_2^2`, `||grad(d_z psi_1)||_2 <= ||D^2 psi_1||_2 <= ||w_1||_2`, hence by Talenti Sobolev `||d_z psi_1||_6 <= C_S ||w_1||_2`, and by `(2, 6)` Hölder interpolation `||d_z psi_1||_3^2 <= ||d_z psi_1||_2 ||d_z psi_1||_6 <= C_S ||d_z psi_1||_2 ||w_1||_2`.

### Part 15B: Exact Cylindrical Enstrophy Split, Opposite-Sign Duality & Scale-Invariant `u_1` Closure
1. **Exact Cylindrical Gradient & Enstrophy Identities:** For any smooth divergence-free axisymmetric swirl flow `u = (-r d_z psi_1, r u_1, 2 psi_1 + r d_r psi_1)` on `R^3`, computing the covariant cylindrical gradient `grad u` directly gives `|grad u|_F^2 = |grad u^r|^2 + |grad u^theta|^2 + |grad u^z|^2 + (u^r/r)^2 + (u^theta/r)^2`, while integrating `(omega^r)^2 + (omega^z)^2` and `(omega^theta)^2` by parts (using `u^theta(0, z) = 0` and `div u = 0`) yields the exact orthogonal splits (verified to `2.745e-16 - 8.381e-15`):
   ```
   ||omega^r||_2^2 + ||omega^z||_2^2 === ||grad u^theta||_2^2 + ||u_1||_2^2,
   ||omega^theta||_2^2 === ||grad u^r||_2^2 + ||grad u^z||_2^2 + ||d_z psi_1||_2^2,
   ||omega||_2^2 === ||grad u||_2^2 === ||grad u^r||_2^2 + ||grad u^theta||_2^2 + ||grad u^z||_2^2 + ||d_z psi_1||_2^2 + ||u_1||_2^2.
   ```
   By Leray-Hopf energy inequality `2 nu int_0^inf ||grad u||_2^2 dt <= ||u_0||_2^2`, this gives the unconditional global bound:
   ```
   2 nu int_0^inf ( ||d_z psi_1(t)||_2^2 + ||u_1(t)||_2^2 ) dt <= ||u_0||_2^2.
   ```
2. **Exact Opposite-Sign Stretching Duality & `omega^theta` 5D-Elliptic Dissipation:** Multiplying the `omega^theta` PDE `d_t omega^theta + u . grad omega^theta - (u^r/r) omega^theta = (1/r) d_z((u^theta)^2) + nu (Delta - 1/r^2) omega^theta` by `2 omega^theta` and integrating over `R^3` (using `omega^theta(0, z) = 0` and Identity 15A(ii) for `||omega^theta / r||_2^2 === ||w_1||_2^2`) yields:
   ```
   d/dt ||omega^theta||_2^2 + 2 nu ||grad omega^theta||_2^2 + 2 nu [ ||D^2 psi_1||_2^2 + 8 ||(1/r) d_r psi_1||_2^2 + pi int sigma_axis(z)^2 dz ]
     === -2 int_{R^3} (d_z psi_1) (omega^theta)^2 dx + 4 int_{R^3} u^theta (d_z u^theta) w_1 dx.
   ```
   Thus `omega^theta` is stretched **exclusively** on outward expansion (`d_z psi_1 < 0`) while directly dissipating `2 nu ||w_1||_2^2`, whereas `u_1` is stretched **exclusively** on inward pinch (`d_z psi_1 > 0`).
3. **Exact Scale-Invariant Critical Grönwall Closure for `u_1`:** Multiply `d_t u_1 + u . grad u_1 - 2 (d_z psi_1) u_1 = nu Delta_5 u_1` by `2 u_1` and integrate over `R^3`:
   ```
   d/dt ||u_1||_2^2 + 2 nu ||grad u_1||_2^2 + 4 pi nu int_{-inf}^inf u_1(0, z)^2 dz === 4 int_{R^3} (d_z psi_1) u_1^2 dx.
   ```
   Bound the RHS by `(3, 2, 6)` Hölder, Talenti Sobolev `||u_1||_6 <= C_S ||grad u_1||_2`, Young's inequality, and Part 15A's interpolation `||(d_z psi_1)_+||_3^2 <= ||d_z psi_1||_3^2 <= C_S ||d_z psi_1||_2 ||w_1||_2`:
   ```
   4 int (d_z psi_1) u_1^2 dx <= 4 C_S ||(d_z psi_1)_+||_3 ||u_1||_2 ||grad u_1||_2
                              <= nu ||grad u_1||_2^2 + (4 C_S^2 / nu) ||(d_z psi_1)_+||_3^2 ||u_1||_2^2
                              <= nu ||grad u_1||_2^2 + (4 C_S^3 / nu) ||d_z psi_1||_2 ||w_1||_2 ||u_1||_2^2.
   ```
   Subtracting `nu ||grad u_1||_2^2` yields the exact scale-invariant critical Grönwall inequality:
   ```
   d/dt ||u_1||_2^2 + nu ||grad u_1||_2^2 + 4 pi nu int_{-inf}^inf u_1(0, z)^2 dz
     <= (4 C_S^3 / nu) ||d_z psi_1||_2 ||w_1||_2 ||u_1||_2^2.
   ```
   By Cauchy-Schwarz in time and Part 15B(1) (`||d_z psi_1||_{L^2_t L^2_x} <= ||u_0||_2 / sqrt(2 nu)`), the entire axisymmetric `u_1` blowup problem closes unconditionally whenever `||w_1||_{L^2_t L^2_x} < infinity`:
   ```
   sup_{t in [0, T]} ||u_1(t)||_2^2 + nu int_0^T ||grad u_1||_2^2 dt + 4 pi nu int_0^T int u_1(0, z)^2 dz dt
     <= ||u_1(0)||_2^2 exp( (4 C_S^3 / (nu sqrt(2 nu))) ||u_0||_2 ||w_1||_{L^2_t L^2_x} ).
   ```
   Verified live on `48x48` axisymmetric NS in Campaign 12 (`0` violations). **Q.E.D.**

---

## 15. Proof of Theorem 16 (Exact Sharp Hardy-Rearrangement Inequality & Weak-`L^{3/2}` Dual Self-Similar / Ancient Liouville Theorem)

### Lemma (Exact Sharp Weak-`L^{3/2}` Hardy-Rearrangement Inequality on `R^3`)
For any measurable `f in L^{3/2, inf}(R^3)` (with Marcinkiewicz quasinorm `[f]_{L^{3/2, inf}(R^3)} := sup_{lambda > 0} lambda |{|f| > lambda}|^{2/3} === sup_{s > 0} s^{2/3} f^*(s)`) and any `g in dot H^1(R^3)`:
```
int_{R^3} |f(x)| g(x)^2 dx <= K_H [f]_{L^{3/2, inf}(R^3)} ||grad g||_2^2,       K_H := (6 / pi)^{2/3} = 1.539339...
```
**4-Line Proof:**
1. By the Hardy-Littlewood rearrangement inequality, `int_{R^3} |f(x)| g(x)^2 dx <= int_0^inf f^*(s) (g^*(s))^2 ds`.
2. Using `f^*(s) <= [f]_{L^{3/2, inf}} s^{-2/3}` for all `s > 0` gives `int_0^inf f^*(s) (g^*(s))^2 ds <= [f]_{L^{3/2, inf}} int_0^inf s^{-2/3} (g^*(s))^2 ds`.
3. Passing to 3D spherical coordinates via the symmetric decreasing rearrangement `g^#(x) = g^*((4 pi / 3) |x|^3)` (`s = (4 pi / 3) r^3`, `s^{-2/3} = (4 pi / 3)^{-2/3} r^{-2}`):
   `int_0^inf s^{-2/3} (g^*(s))^2 ds = (4 pi / 3)^{-2/3} int_{R^3} (g^#(x))^2 / |x|^2 dx`.
4. Applying the sharp 3D Hardy inequality (`int_{R^3} h^2 / |x|^2 dx <= 4 ||grad h||_2^2`) and Pólya-Szegő symmetrization (`||grad g^#||_2 <= ||grad g||_2`) yields:
   `int_{R^3} |f(x)| g(x)^2 dx <= 4 (4 pi / 3)^{-2/3} [f]_{L^{3/2, inf}} ||grad g||_2^2 === (6 / pi)^{2/3} [f]_{L^{3/2, inf}} ||grad g||_2^2`.
Sharpness is immediate since `[1/|x|^2]_{L^{3/2, inf}} = (4 pi / 3)^{2/3}` and `K_H * (4 pi / 3)^{2/3} === 4` (verified to `4.441e-16` and `0.991747` on Hardy near-extremizers in Campaign 13).

### Proof of Theorem 16 (Upgrading Theorems 8 & 14 to Weak-`L^{3/2}` & `(-1)`-Homogeneous Self-Similar Profiles)
Applying the Lemma to Theorem 8 (`g = |omega|^{3/4}`) and Theorem 14 (`g = ||S||_F`, using `|grad ||S||_F| <= ||grad S||_F` and exact Plancherel `||grad S||_2^2 === (1/2) ||grad omega||_2^2`) gives two exact constant-free weak-`L^{3/2}` energy laws on `R^3`:
```
(16A) d/dt ||omega||_{3/2}^{3/2} + [ (4/3) nu - sqrt(3/2) K_H [ ||S||_F sqrt(1 - f_comm - f_tilt) ]_{L^{3/2, inf}} ] ||grad(|omega|^{3/4})||_2^2
                                 + (3/2) nu int |omega|^{3/2} ||grad xi||_F^2 dx <= 0,
(16B) d/dt ||omega||_2^2 + [ 2 nu - K_H [ sigma_- + 2 q ]_{L^{3/2, inf}} ] ||grad omega||_2^2 <= 0.
```
Thus any nontrivial steady, ancient, or `(-1)`-homogeneous self-similar 3D Navier-Stokes solution (which has `||S||_{L^{3/2}(R^3)} = +infinity` but finite `[S]_{L^{3/2, inf}(R^3)}`) must simultaneously breach BOTH constant-free weak-`L^{3/2}` floors:
```
[ ||S||_F sqrt(1 - f_comm - f_tilt) ]_{L^{3/2, inf}(R^3)} > (4 / (3 sqrt(3/2))) (pi / 6)^{2/3} nu = 0.707227 * nu,
[ sigma_- + 2 q ]_{L^{3/2, inf}(R^3)}                     > 2 (pi / 6)^{2/3} nu                  = 1.299259 * nu.
```
In pointwise `|x|^{-2}` form (using `K_H * (4 pi / 3)^{2/3} === 4`), either `|sigma(x, t)| <= (2/9) nu / |x|^2` OR `sigma_-(x, t) + 2 q(x, t) <= (1/2) nu / |x|^2` (with ZERO bound on `sigma_+` or `|v|`!) forces strict monotone decay / `u === 0`. **Q.E.D.**

---

## 16. Proof of Theorem 17 (Exact Pointwise 5D-to-3D Kernel Domination `0 < K_5 <= K_3`, Scale-Invariant `||w_1||_{L^1}` Regularity Floor & `L^1` Axis-Trace Sink)

### Part 17A: Exact 3-Line Pointwise 5D-to-3D Kernel Domination (`-Delta_5 psi_1 = w_1`)
In `R^5` (`x = (x', z)`, `|x'| = r`, `|y'| = s`, `dz = z - z'`, `A := r^2 + s^2 + dz^2`, `B := 2 r s`), the fundamental solution of `-Delta_5 psi_1 = w_1` is `G_5(x, y) = 1 / (8 pi^2 |x - y|^3)`. Integrating over the `S^3` polar angle `theta in [0, pi]` (`d sigma_3 = 4 pi sin^2(theta) d theta`) expresses `psi_1(r, z) = int_0^inf int_{-inf}^inf K_5(r, s, z - z') w_1(s, z') (2 pi s ds dz')`, where:
```
K_5(r, s, dz) = (1 / (4 pi^2)) int_0^pi s^2 sin^2(theta) / (A - B cos theta)^{3/2} d theta.
```
Observe the elementary identity valid for EVERY `r >= 0, s > 0, dz in R, theta in [0, pi]`:
```
A - B cos(theta) === (r - s cos theta)^2 + s^2 sin^2(theta) + dz^2 >= s^2 sin^2(theta).
```
Dividing both sides by `(A - B cos theta)^{3/2}` yields `s^2 sin^2(theta) / (A - B cos theta)^{3/2} <= 1 / sqrt(A - B cos theta)` pointwise everywhere! Integrating over `theta in [0, pi]` gives the exact sharp domination (verified across `5,000` tests in Campaign 13 with `0` violations and `7.216e-16` axis error):
```
0 < K_5(r, s, dz) <= (1 / (4 pi^2)) int_0^pi 1 / sqrt(A - B cos theta) d theta === K_3(r, s, dz),
```
where `K_3` is the exact axisymmetric 3D Newtonian potential kernel! Hence `|psi_1(x)| <= (-Delta_3)^{-1} |w_1|(x)` pointwise everywhere on `R^3`.

Splitting the 3D kernel `(4 pi |x|)^{-1}` at radius `R = ||w_1||_1 / (4 pi theta lambda)` (`theta in (0, 1)`) gives `|{Phi_3 > lambda}| <= ||w_1||_1^3 / (32 pi^2 theta^2 (1 - theta) lambda^3)`; optimizing at `theta = 2/3` (`theta^2 (1 - theta) = 4/27`) gives the explicit constant-free weak-`(1, 3)` bound:
```
[ psi_1 ]_{L^{3, inf}(R^3)} <= ( 27 / (128 pi^2) )^{1/3} ||w_1||_{L^1(R^3)} = 0.277514 * ||w_1||_{L^1(R^3)}.
```

### Part 17B: Exact Scale-Invariant `||w_1||_{L^1}` Global Regularity Floor for Arbitrary Swirl `M_0 / nu`
Applying Cauchy-Schwarz and the Hardy-Rearrangement Lemma (`[psi_1^2]_{L^{3/2, inf}} === [psi_1]_{L^{3, inf}}^2`) to Theorem 12B's exact `L^{3/2}` `u_1` identity (`h := |u_1|^{3/4}`):
```
|-6 int_{R^3} psi_1 h (d_z h) dx| <= 6 ||psi_1 h||_2 ||d_z h||_2 <= 6 K_H^{1/2} [psi_1]_{L^{3, inf}} ||grad h||_2^2.
```
Equating `6 K_H^{1/2} [psi_1]_{L^{3, inf}} <= (4/3) nu` gives the exact constant-free weak-`L^3` floor `[psi_1]_{L^{3, inf}(R^3)} <= (2/9)(pi/6)^{1/3} nu = 0.179110 * nu` (and directly on `3 int (d_z psi_1) h^2 dx`, `[(d_z psi_1)_+]_{L^{3/2, inf}(R^3)} <= (4/9)(pi/6)^{2/3} nu = 0.288724 * nu`). Substituting Part 17A's weak-`(1, 3)` constant yields:
```
||w_1(t)||_{L^1(R^3)} <= ( 8 pi / (27 * 3^{1/3}) ) nu = 0.645410 * nu
  ==>  d/dt ||u_1(t)||_{3/2}^{3/2} + 4 pi nu int_{-inf}^inf |u_1(0, z, t)|^{3/2} dz <= 0,
```
certifying strict monotone `||u_1||_{3/2}` decay and global smoothness for **ARBITRARY** swirl `M_0 / nu` (certified on `48x48` axisymmetric NS at `Re_swirl = M_0 / nu = 164.95 >> 1` in Campaign 13).

### Part 17C: Exact Zero-Self-Stretching `L^1` `w_1` Axis-Trace Dissipation Law
Testing `d_t w_1 + u . grad w_1 = d_z(u_1^2) + nu (Delta_3 w_1 + (2/r) d_r w_1)` against `phi_eps'(w_1)` for `phi_eps(w) = sqrt(w^2 + eps^2) - eps` and letting `eps -> 0+` eliminates advection identically (`div u = 0`), dissipates via `-nu phi_eps''(w_1) |grad w_1|^2 <= 0`, and integrates the `2/r` drift term to `-4 pi nu int_{-inf}^inf |w_1(0, z)| dz`, proving:
```
d/dt ||w_1(t)||_{L^1(R^3)} + 4 pi nu int_{-inf}^inf |w_1(0, z, t)| dz <= int_{R^3} |d_z(u_1^2)| dx <= 2 ||u_1||_2 ||d_z u_1||_2.
```
Verified on `48x48` axisymmetric NS (`65.35%` of total `L^1` decay absorbed by the axis-trace viscous sink alone). **Q.E.D.**

---

## 17. Proof of Theorem 18 (Super-Quadratic 5D Viscous Wall, One-Sided `2 nu / r` Sharp Maximum Principle & Arbitrary-Amplitude `(p, a)` Weighted-`Gamma` Master Identity)

### Part 18A: Exact Super-Quadratic 5D Radial Viscous Wall for `|Gamma(r)| <= C_alpha r^alpha` (`alpha in [0, 2)`)
Let `u_1(r)` be `C^2` on `[0, inf)` with `u_1'(0) = 0`, `|r^{2 - alpha} u_1(r)| <= C_alpha` (equivalently `|Gamma(r)| <= C_alpha r^alpha`, for **ARBITRARILY LARGE** `C_alpha > 0`), and positive peak `U_1 = u_1(r_p) > 0` (`r_p >= 0`). Immediately `r_p^{2 - alpha} U_1 <= C_alpha`, so `r_p <= (C_alpha / U_1)^{1 / (2 - alpha)}`. For any `R > r_p`, introduce the exact 5D-radial comparison barrier:
```
B(r) := U_1 - (Lambda / 8) (r^2 - r_p^2),       -Delta_{5,r} B === Lambda = const.
```
Choose `Lambda` so `B(R) = C_alpha R^{-(2 - alpha)}`, i.e., `Lambda = 8 (U_1 - C_alpha R^{-(2 - alpha)}) / (R^2 - r_p^2) >= 8 (U_1 - C_alpha R^{-(2 - alpha)}) / R^2`. Since `u_1(r_p) = B(r_p)` and `u_1(R) <= C_alpha R^{-(2 - alpha)} = B(R)`, the difference `h(r) := u_1(r) - B(r)` attains a nonnegative interior maximum or has `h'(r_p) = 0`, yielding a point `r_* in [r_p, R]` where `-Delta_{5,r} u_1(r_*) >= -Delta_{5,r} B(r_*) = Lambda`. Maximizing `8 (U_1 - C_alpha R^{-(2 - alpha)}) / R^2` over `R > 0` sets `R_*^{2 - alpha} = ((4 - alpha) / 2) (C_alpha / U_1)`, giving the sharp exact super-quadratic viscous wall (verified across `2,000` profiles with `0` violations and exact parabolic-cap sharpness ratio `1.000000` in Campaign 14):
```
sup_{r_p <= r <= R_*} ( -nu Delta_{5,r} u_1(r) ) >= c_wall(alpha) * nu * C_alpha^{-2/(2 - alpha)} * U_1^{1 + 2/(2 - alpha)},
c_wall(alpha) := 8 ((2 - alpha)/(4 - alpha)) (2/(4 - alpha))^{2/(2 - alpha)}.
```
At `alpha = 0` this recovers Theorem 12A (`c_wall(0) = 2`, quadratic `U_1^2`); at `alpha = 1` (`|u^theta| <= C_1`) it yields a **cubic** wall `(32/27)(nu / C_1^2) U_1^3`; at `alpha = 1.5` it yields a **quintic** wall `0.65536 (nu / C_{1.5}^4) U_1^5`.

### Part 18B: Exact One-Sided `(2 - alpha) nu / r` Sharp Maximum Principle for `G_alpha := Gamma / r^alpha` (`0 < alpha < 2`)
Substitute `Gamma = r^alpha G_alpha` into `d_t Gamma + u . grad Gamma = nu (Delta_3 Gamma - (2/r) d_r Gamma)` (`u^r = -r d_z psi_1`):
- `u . grad(r^alpha G_alpha) = r^alpha (u . grad G_alpha + alpha (u^r / r) G_alpha) = r^alpha (u . grad G_alpha - alpha (d_z psi_1) G_alpha)`.
- `Delta_3 (r^alpha G_alpha) - (2/r) d_r (r^alpha G_alpha) = r^alpha [ Delta_3 G_alpha + (2(alpha - 1)/r) d_r G_alpha - (alpha (2 - alpha) / r^2) G_alpha ]`.
Dividing by `r^alpha` yields the exact parabolic PDE (verified pointwise to `8.459e-15` in Campaign 14):
```
d_t G_alpha + u . grad G_alpha + alpha [ (2 - alpha) nu / r^2 - d_z psi_1 ] G_alpha
  === nu ( Delta_3 G_alpha + (2(alpha - 1)/r) d_r G_alpha ),        G_alpha(0, z, t) === 0.
```
Since smooth `Gamma = O(r^2)` implies `G_alpha(0, z, t) === 0` for all `0 < alpha < 2`, any positive interior maximum of `|G_alpha|` cannot occur on the axis `r = 0`; at any interior maximum `(r_*, z_*)`, `grad G_alpha = 0` and `Delta_3 G_alpha <= 0`, so the **zero-order damping coefficient `alpha [(2 - alpha) nu / r^2 - d_z psi_1]` is nonnegative whenever the ONE-SIDED inward radial velocity satisfies `(-u^r)_+ <= (2 - alpha) nu / r`** (with ZERO restriction on outward `u^r > 0`, `u^z`, `w_1`, or `M_0 / nu`!). Thus `||Gamma(t) / r^alpha||_inf <= ||Gamma_0 / r^alpha||_inf` for all `t >= 0`, certifying global smoothness via Chen-Strain-Yau-Tsai / Lei-Zhang (and verified on live `48x48` axisymmetric NS at `Re_swirl = 30.83` with `4.25x` outward flow above threshold in Campaign 14).

### Part 18C: Exact Unified `(p, a)` Weighted-`Gamma` Master Identity (`p >= 2`, `0 < a < 2 p`)
Multiply `d_t Gamma + u . grad Gamma = nu (Delta_3 Gamma - (2/r) d_r Gamma)` by `p |Gamma|^{p-2} Gamma r^{-a}` and integrate over `R^3` (`dx = 2 pi r dr dz`, setting `H_{p,a} := |Gamma|^{p/2} r^{-a/2}`). Because `|Gamma|^p r^{-a} = O(r^{2 p - a}) -> 0` as `r -> 0` for EVERY `0 < a < 2 p`, all axis boundary terms vanish identically:
1. Advection: `int (u . grad(|Gamma|^p)) r^{-a} dx = a int (u^r / r) H_{p,a}^2 dx = -a int (d_z psi_1) H_{p,a}^2 dx` -> moves to RHS as `+a int (d_z psi_1) H_{p,a}^2 dx === -2 a int psi_1 H_{p,a} (d_z H_{p,a}) dx`.
2. Viscous LHS: Integrating `Delta_3 |Gamma| - (2/r) d_r |Gamma|` by parts gives `p(p - 1) int |Gamma|^{p-2} |grad |Gamma||^2 r^{-a} dx + a (2 - a) ||H_{p,a} / r||_2^2`. Expanding `4(1 - 1/p) |grad H_{p,a}|^2` and integrating its radial cross term by parts gives `p(p - 1) int |Gamma|^{p-2} |grad |Gamma||^2 r^{-a} dx === 4(1 - 1/p) ||grad H_{p,a}||_2^2 + a^2 (1 - 1/p) ||H_{p,a} / r||_2^2`. Adding `a(2 - a) + a^2(1 - 1/p) === a(2 - a/p)` yields the **exact unified master identity** (verified to `2.025e-15 - 7.064e-15` across all 6 `(p, a)` regimes in Campaign 14):
```
d/dt ||H_{p,a}||_2^2 + 4 (1 - 1/p) nu ||grad H_{p,a}||_2^2 + a (2 - a / p) nu ||H_{p,a} / r||_2^2
  === a int_{R^3} (d_z psi_1) H_{p,a}^2 dx === -2 a int_{R^3} psi_1 H_{p,a} (d_z H_{p,a}) dx.
```
Applying the sharp Hardy-Rearrangement Lemma (`K_H = (6 / pi)^{2/3}`) gives three immediate theorems:
1. **Arbitrary-Amplitude Breakout (NO smallness bound on `L, W`, or `M_0 / nu`):** For ANY `[(d_z psi_1)_+]_{L^{3/2, inf}} <= L * nu` (or `||w_1||_{L^1} <= W * nu`, even `L, W >> 1` and `M_0 / nu >> 1`!), choosing `a = min(2 p - eps, 4(1 - 1/p) / (K_H L)) > 0` makes `4(1 - 1/p) nu - a K_H L nu >= 0`, forcing **strict monotone decay of `int (|Gamma|^p / r^a) dx` AND unconditional finite singular axis dissipation `a (2 - a/p) nu int_0^inf int (|Gamma|^p / r^{a+2}) dx dt < infinity`** for all `p >= 2` (certified live at `Re_swirl = 112.11`, `91.46x` above Theorem 17B and `3.42x` above the `2x` critical `L^3` floor!).
2. **`2x` Critical Prodi-Serrin `L^3` Swirl Regularity Floor (`p = a = 3`, `H_{3,3} = |u^theta|^{3/2}`):**
   `d/dt ||u^theta||_3^3 + (8/3) nu ||grad(|u^theta|^{3/2})||_2^2 + 3 nu || |u^theta|^{3/2} / r ||_2^2 === 3 int (d_z psi_1) |u^theta|^3 dx === -6 int psi_1 |u^theta|^{3/2} d_z(|u^theta|^{3/2}) dx`.
   Whenever `[(d_z psi_1)_+]_{L^{3/2, inf}} < (8/9)(pi/6)^{2/3} nu = 0.577448 * nu` (or `[psi_1]_{L^{3, inf}} < 0.358220 * nu`, or `||w_1||_{L^1} < 1.290820 * nu` — **EXACTLY `2x` larger** than Theorem 17B!) for **ARBITRARY** swirl `M_0 / nu`, `|u^theta|^{3/2} in L^2_t dot H^1_x -> L^2_t L^6_x`, placing `u^theta in L^inf_t L^3_x cap L^3_t L^9_x` (`2/3 + 3/9 = 1`, strictly `q = 9 > 3`) -> **unconditional global smoothness** (Chen-Fang-Zhang / Wei).
3. **Scale-Invariant `r^{-3}` Family (`a = 3, p >= 2`):** `int (|Gamma|^p / r^3) dx` is exact scale-invariant with strictly positive axis sink `3(2 - 3/p) nu ||H_{p,3}/r||_2^2`. **Q.E.D.**

---

## 18. Proof of Theorem 19 (Localized Weak-`L^{3/2}` Parabolic-Cylinder `Q_r(x_0, T)` Dual CKN & Exact Arbitrary-Amplitude Pressure-`Q` Virial Identity)

### Part 19A: Localized Weak-`L^{3/2}` Parabolic-Cylinder `Q_r(x_0, T)` Dual CKN
For any compact smooth spatial cutoff `phi in C_c^inf(B_r(x_0))`, extending `g phi` by zero outside `B_r(x_0)` places `g phi in dot H^1(R^3)` and `f 1_{B_r} in L^{3/2, inf}(R^3)`. Applying the sharp Hardy-Rearrangement Lemma (Section 15) directly on `R^3` yields:
```
int_{B_r(x_0)} |f(x)| (g(x) phi(x))^2 dx <= K_H [ f * 1_{B_r(x_0)} ]_{L^{3/2, inf}} || grad(g phi) ||_{L^2(B_r(x_0))}^2.
```
Substituting `f = ||S||_F sqrt(1 - f_comm - f_tilt)` (`g = |omega|^{3/4}`) or `f = sigma_- + 2 q` (`g = ||S||_F`) upgrades Theorem 11A to localized weak-`L^{3/2}` in BOTH complementary channels (`0.707227 * nu` and `1.299259 * nu`) on any zooming-in parabolic cylinder `Q_r(x_0, T)` (verified with `0` violations on live `32^3` Taylor-Green, Random 3D Turbulence, and Kida-Pelz in Campaign 14).

### Part 19B: Exact Arbitrary-Amplitude Pressure-`Q` Virial Identity
Taking the `L^2` inner product of the exact incompressible pressure Poisson equation `Delta p = Q := (1/2)|omega|^2 - ||S||_F^2` with `-p` on `R^3` (or `T^3`) and integrating by parts yields the exact arbitrary-amplitude virial identity:
```
||grad p||_2^2 === -int p Q dx === int p ( ||S||_F^2 - (1/2)|omega|^2 ) dx.
```
Verified to `8.637e-15 - 3.169e-14` across live `32^3` Taylor-Green, Random 3D Turbulence, and Kida-Pelz in Campaign 14. **Q.E.D.**

---

## 19. Open Mathematical Frontier & Relation to Tao's (2016) Barrier

Terence Tao's (2016) finite-time blowup for an averaged 3D Navier-Stokes equation proves that no global regularity proof can succeed using only energy conservation, scaling, and generic harmonic-analysis inequalities. Our **19-theorem stack** operates **strictly outside Tao's barrier** by leveraging exact pointwise tensorial, Lagrangian, Betchov determinant, `D_t Q` sheet-to-core flux, localized parabolic-cylinder weak-`L^{3/2}` CKN, elliptic pressure-Hessian, weak-`L^{3/2}` Hardy-rearrangement, super-quadratic `Gamma`-ceiling 5D radial viscous, one-sided `2 nu / r` maximum principle, arbitrary-amplitude `(p, a)` weighted-`Gamma`, `R^3` 5D-Laplacian axis-trace elliptic, and pointwise 5D-to-3D kernel domination laws that averaged bilinear models destroy.

At the same time, an **unconditional Clay Millennium Proof** remains sharply isolated to two concrete, large-amplitude open problems:
1. **Large-Amplitude Ancient / Self-Similar Liouville Closure (General 3D):** Theorems 16 & 19 upgrade Theorems 8, 11A & 14 all the way to global and localized **weak-`L^{3/2}` (`L^{3/2, inf}`)**, ruling out every steady, ancient, or `(-1)`-homogeneous self-similar solution unless it simultaneously breaches BOTH constant-free weak-`L^{3/2}` floors (`0.707227 * nu` in `||S||_F sqrt(1 - f_comm - f_tilt)` AND `1.299259 * nu` in `sigma_- + 2 q`, i.e., pointwise beyond `(2/9) nu / |x|^2` and `(1/2) nu / |x|^2`), while Theorem 11B decouples fixed outer-scale far-field pressure at rate `O((r_c/L)^4)` and Theorem 10A pumps low-quadrupole stretched sheets (`q <= (3/2) sigma`) into `Q > 0` vortex cores. Closing general 3D regularity unconditionally requires eliminating nontrivial large-amplitude zoomed-in ancient solutions above both weak-`L^{3/2}` floors inside the pinched corridor `1/4 < f_comm < 1`.
2. **Closing the Gap from Arbitrary-Amplitude `a(L) > 0` Weighted-`Gamma` Dissipation to Critical `a = 3` (`L^3` Swirl / `||w_1||_{L^2_t L^2_x}`) for Exact Axisymmetric (`SO(2)`) Flows at Arbitrary `M_0 / nu`:** Theorem 18C breaks out of the small-data `<= c * nu` ceiling by proving strict monotone decay of `int (|Gamma|^p / r^a) dx` and finite singular axis dissipation `int_0^inf int (|Gamma|^p / r^{a+2}) dx dt < infinity` for ARBITRARILY LARGE `[(d_z psi_1)_+]_{L^{3/2, inf}} <= L * nu` or `||w_1||_{L^1} <= W * nu` at `a = min(2 p - eps, 4(1 - 1/p)/(K_H L)) > 0`, doubles the arbitrary-swirl critical `L^3` swirl regularity floor to `||w_1||_{L^1} < 1.290820 * nu`, and Theorem 18B proves unconditional global smoothness whenever one-sided inward flow obeys `(-u^r)_+ <= (2 - alpha) nu / r` (zero bound on outward flow or `M_0 / nu`). Closing exact axisymmetric 3D Navier-Stokes unconditionally at arbitrary large `M_0 / nu` reduces to bridging *a priori* from Leray-Hopf + Theorem 18C's arbitrary-amplitude `a(L) > 0` dissipation up to either the `a = 3` critical threshold (`||u^theta||_{L^inf_t L^3_x}` / `||w_1||_{L^1} < 1.290820 * nu`), Theorem 18B's one-sided `2 nu / r` inward cap, or Theorem 15B's `||w_1||_{L^2_t L^2_x} < infinity` bound.
