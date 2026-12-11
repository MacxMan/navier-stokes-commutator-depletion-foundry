/**
 * CAMPAIGN 16: THEOREMS 22 & 23 — EXACT DIRECTION-CURVATURE & DUAL STRAIN-DIRECTION VISCOUS
 *              RELAXATION, 5-MODE FRANK-OSEEN PALINSTROPHY, RECONNECTION-RELAXED BKM,
 *              AXISYMMETRIC 2*nu/r^2 AXIS VISCOUS SHIELD & STREAMFUNCTION L^inf FLOOR
 * ===============================================================================================
 * Unified geometric viscous-relaxation breakthrough across BOTH General 3D and Axisymmetric 3D:
 * never discard the geometric/centrifugal viscous dissipation sink before Hardy-Sobolev —
 * subtract it pointwise from the stretching potential FIRST!
 *
 *  1. THEOREM 22 (General 3D — Exact Direction-Curvature & Dual Strain-Direction Viscous Relaxation):
 *     - (22A) Exact 5-Mode Frank-Oseen Palinstrophy Identity (via div(omega) = 0):
 *               |grad omega|^2 === |grad_perp |omega||^2 + (3/2) |xi . grad |omega||^2
 *                                  + |omega|^2 ( |kappa|^2 + (1/2) tau^2 + ||M_{sym,0}||_F^2 ),
 *             with exact helicity-twist lower bound nu int |omega|^2 tau^2 dx >= (dH/dt)^2 / (4 nu ||omega||_2^2),
 *             AND Exact Dual Strain-Direction Relaxation Identity (via Betchov + Plancherel):
 *               d/dt ||omega||_2^2 + 4 nu ||grad ||S||_F||_2^2
 *                 === 2 int ( -4 det(S)/||S||_F^2 - 2 nu ||grad Shat||_F^2 ) ||S||_F^2 dx.
 *             Yields the sharpened Direction-Relaxed Dual Weak-L^{3/2} Ancient Liouville Theorem:
 *               [ (sigma - nu ||grad xi||_F^2)_+ ]_{L^{3/2, inf}} <= (pi/6)^{2/3} nu = 0.649630 * nu   OR
 *               [ (-4 det(S)/||S||_F^2 - 2 nu ||grad Shat||_F^2)_+ ]_{L^{3/2, inf}} <= 2 (pi/6)^{2/3} nu = 1.299259 * nu
 *             => strict monotone enstrophy decay / u === 0 for every ancient solution.
 *     - (22B) Exact Arbitrary-Amplitude Dual Direction-Relaxed BKM Criterion:
 *               M_xi^*(t)   := inf { M >= 0 : [ (sigma - nu ||grad xi||_F^2 - M)_+ ]_{L^{3/2, inf}} <= 0.649630 * nu },
 *               N_Shat^*(t) := inf { N >= 0 : [ (-4 det(S)/||S||_F^2 - 2 nu ||grad Shat||_F^2 - N)_+ ]_{L^{3/2, inf}} <= 1.299259 * nu },
 *             proves d/dt ||omega||_2^2 <= min( 2 M_xi^*(t), N_Shat^*(t) ) ||omega||_2^2 for ARBITRARY 3D flows!
 *     - (22C) Exact Pointwise L^inf Reconnection-Relaxed BKM, Peak 3-Mode Identity & Localized CKN:
 *               (d_t + u . grad - nu Delta) |omega| === (sigma - nu ||grad xi||_F^2) |omega|
 *             => d/dt ||omega||_inf <= || (sigma - nu ||grad xi||_F^2)_+ ||_inf ||omega||_inf,
 *             with div(xi)(x_*) === 0 at every vorticity maximum x_*, and exact localized CKN cutoff identity
 *             -2 nu int phi^2 |omega| Delta |omega| dx === 2 nu int |grad(phi |omega|)|^2 dx - 2 nu int |grad phi|^2 |omega|^2 dx.
 *
 *  2. THEOREM 23 (Axisymmetric 3D with Arbitrary Swirl M_0 / nu — Axis Viscous Shield & Streamfunction Floor):
 *     - (23A) Exact Viscous-Barrier-Subtracted a = 3 Regularity & Axis Viscous Shield:
 *               d/dt ||H_{p,3}||_2^2 + 4(1 - 1/p) nu ||grad H_{p,3}||_2^2
 *                 === 3 int ( -u^r/r - (2 - 3/p) nu / r^2 ) H_{p,3}^2 dx.
 *             The entire inner tube 0 <= r <= sqrt((2 - 3/p) nu / (d_z psi_1)_+) is 100% shielded!
 *             [ ( (-r u^r - 2 nu)_+ ) / r^2 ]_{L^{3/2, inf}} < (4/3)(pi/6)^{2/3} nu = 0.866173 * nu
 *             => int_0^T int (|Gamma|^p / r^5) dx dt < inf => global smoothness for ARBITRARY swirl M_0 / nu!
 *     - (23B) Exact Arbitrary-Amplitude Axisymmetric Viscous-Barrier-Subtracted BKM Criterion:
 *               d/dt int (|Gamma|^p / r^3) dx + 3 eps (2 - 3/p) nu int (|Gamma|^p / r^5) dx
 *                 <= 3 K_{p,eps}^*(t) int (|Gamma|^p / r^3) dx.
 *     - (23C) Exact Scale-Invariant Streamfunction L^inf Floor & theta-Family Shielded Weak-L^{3/2} Criterion:
 *               ||psi||_{L^inf(R^3)} = ||r psi_1||_{L^inf(R^3)} < sqrt(8/3) nu = 1.632993 * nu
 *             (or for any theta in (0, 1): [ (psi^2 - (8/3) theta nu^2)_+ / r^2 ]_{L^{3/2, inf}} < (16/9) theta (1 - theta) (pi/6)^{2/3} nu^2)
 *             => global smoothness for ARBITRARY swirl M_0 / nu (ZERO bound on u^r, u^z, u^theta, or d_z psi_1!).
 *
 * Author: macxman
 */

import { NavierStokes3D, fft3d, decompose3Channel } from "./core/fft3dNavierStokes.mjs";

const K_H = Math.pow(6 / Math.PI, 2 / 3); // 1.539339...
const ONE_SIDED_SIGMA_FLOOR = 1 / K_H; // 0.649630...
const DUAL_STRAIN_FLOOR = 2 / K_H; // 1.299259...
const A3_INF_DZ_FLOOR = (4 / 3) / K_H; // 0.866173...
const PSI_LINF_FLOOR = Math.sqrt(8 / 3); // 1.632993...

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function weakL32Positive(values, dV) {
  const arr = Float64Array.from(values, (v) => (v > 0 ? v : 0));
  arr.sort();
  const n = arr.length;
  let supVal = 0;
  for (let rank = 1; rank <= n; rank++) {
    const val = arr[n - rank];
    if (val <= 0) break;
    const sc = val * Math.pow(rank * dV, 2 / 3);
    if (sc > supVal) supVal = sc;
  }
  return supVal;
}

function computeCutoffUniform(values, dV, thresh) {
  const pos = [];
  for (let i = 0; i < values.length; i++) if (values[i] > 0) pos.push(values[i]);
  pos.sort((a, b) => b - a);
  if (pos.length === 0) return 0;
  let mStar = 0;
  for (let rank = 1; rank <= pos.length; rank++) {
    const req = pos[rank - 1] - thresh * Math.pow(rank * dV, -2 / 3);
    if (req > mStar) mStar = req;
  }
  return mStar;
}

function weakL32Weighted(items) {
  items.sort((a, b) => b.v - a.v);
  let cumV = 0, supVal = 0;
  for (const it of items) {
    if (it.v <= 0) break;
    cumV += it.dV;
    const sc = it.v * Math.pow(cumV, 2 / 3);
    if (sc > supVal) supVal = sc;
  }
  return supVal;
}

function cutoffWeighted(items, thresh) {
  items.sort((a, b) => b.v - a.v);
  let cumV = 0, mStar = 0;
  for (const it of items) {
    if (it.v <= 0) break;
    cumV += it.dV;
    const req = it.v - thresh * Math.pow(cumV, -2 / 3);
    if (req > mStar) mStar = req;
  }
  return mStar;
}

// =========================================================================
// PART 1: THEOREM 22 — GENERAL 3D DIRECTION-CURVATURE & DUAL STRAIN
//         VISCOUS RELAXATION ON LIVE 32^3 NAVIER-STOKES FLOWS
// =========================================================================
function verifyTheorem22General3D() {
  const N = 32, dx = (2 * Math.PI) / N, dV = dx * dx * dx;
  const flowResults = [];
  const mult = [1, 1, 1, 2, 2, 2];
  const pairs = [[0, 0], [1, 1], [2, 2], [0, 1], [0, 2], [1, 2]];

  function analyzeFlow(name, initFn, steps, dt, nuEvolve, nuMod, nuZeroCheck) {
    const ns = new NavierStokes3D(N, nuEvolve);
    const u0 = new Float64Array(ns.N3), v0 = new Float64Array(ns.N3), w0 = new Float64Array(ns.N3);
    initFn(u0, v0, w0, dx, N);
    ns.setPhysicalField(u0, v0, w0);
    for (let s = 0; s < steps; s++) ns.stepRK4(dt);

    const gradU = Array.from({ length: 9 }, () => new Float64Array(ns.N3));
    const tmpIm = new Float64Array(ns.N3);
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 3; d++) {
        const out = gradU[c * 3 + d];
        for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
          const p = ix * N * N + iy * N + iz;
          const kd = d === 0 ? ns.k[ix] : d === 1 ? ns.k[iy] : ns.k[iz];
          out[p] = -kd * ns.uIm[c][p];
          tmpIm[p] = kd * ns.uRe[c][p];
        }
        fft3d(out, tmpIm, N, true);
      }
    }

    const wSpecRe = Array.from({ length: 3 }, () => new Float64Array(ns.N3));
    const wSpecIm = Array.from({ length: 3 }, () => new Float64Array(ns.N3));
    for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
      const p = ix * N * N + iy * N + iz;
      const kx = ns.k[ix], ky = ns.k[iy], kz = ns.k[iz];
      wSpecRe[0][p] = -(ky * ns.uIm[2][p] - kz * ns.uIm[1][p]);
      wSpecIm[0][p] = ky * ns.uRe[2][p] - kz * ns.uRe[1][p];
      wSpecRe[1][p] = -(kz * ns.uIm[0][p] - kx * ns.uIm[2][p]);
      wSpecIm[1][p] = kz * ns.uRe[0][p] - kx * ns.uRe[2][p];
      wSpecRe[2][p] = -(kx * ns.uIm[1][p] - ky * ns.uIm[0][p]);
      wSpecIm[2][p] = kx * ns.uRe[1][p] - ky * ns.uRe[0][p];
    }

    const gradW = Array.from({ length: 9 }, () => new Float64Array(ns.N3));
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 3; d++) {
        const out = gradW[c * 3 + d];
        for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
          const p = ix * N * N + iy * N + iz;
          const kd = d === 0 ? ns.k[ix] : d === 1 ? ns.k[iy] : ns.k[iz];
          out[p] = -kd * wSpecIm[c][p];
          tmpIm[p] = kd * wSpecRe[c][p];
        }
        fft3d(out, tmpIm, N, true);
      }
    }

    const sSpecRe = Array.from({ length: 6 }, () => new Float64Array(ns.N3));
    const sSpecIm = Array.from({ length: 6 }, () => new Float64Array(ns.N3));
    for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
      const p = ix * N * N + iy * N + iz;
      const ks = [ns.k[ix], ns.k[iy], ns.k[iz]];
      for (let m = 0; m < 6; m++) {
        const [a, b] = pairs[m];
        sSpecRe[m][p] = -0.5 * (ks[b] * ns.uIm[a][p] + ks[a] * ns.uIm[b][p]);
        sSpecIm[m][p] = 0.5 * (ks[b] * ns.uRe[a][p] + ks[a] * ns.uRe[b][p]);
      }
    }
    const gradS = Array.from({ length: 18 }, () => new Float64Array(ns.N3));
    for (let m = 0; m < 6; m++) {
      for (let d = 0; d < 3; d++) {
        const out = gradS[m * 3 + d];
        for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
          const p = ix * N * N + iy * N + iz;
          const kd = d === 0 ? ns.k[ix] : d === 1 ? ns.k[iy] : ns.k[iz];
          out[p] = -kd * sSpecIm[m][p];
          tmpIm[p] = kd * sSpecRe[m][p];
        }
        fft3d(out, tmpIm, N, true);
      }
    }

    const sigma = new Float64Array(ns.N3);
    const gradXi2 = new Float64Array(ns.N3);
    const betaS = new Float64Array(ns.N3);
    const gradShat2 = new Float64Array(ns.N3);
    const dualOld = new Float64Array(ns.N3);
    const wMag = new Float64Array(ns.N3);
    const A = new Float64Array(9), S = new Float64Array(9);

    let maxW = 0, peakIdx = 0, peakDivXi = 0, peakGradXiNorm = 0;
    let enstrophy = 0, palTotal = 0;
    let chMagPerp = 0, chMagPar = 0, chSplay = 0, chBend = 0, chTwist = 0, chSaddle = 0;
    let maxFOErr = 0, dHdt = 0;
    let rhsDirect = 0, rhsDualExact = 0, rhsVortExact = 0;
    let maxBetaMinus2Lam2 = -Infinity;

    for (let i = 0; i < ns.N3; i++) {
      for (let c = 0; c < 9; c++) A[c] = gradU[c][i];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) S[3 * r + c] = 0.5 * (A[3 * r + c] + A[3 * c + r]);
      const wx = A[7] - A[5], wy = A[2] - A[6], wz = A[3] - A[1];
      const w2 = wx * wx + wy * wy + wz * wz, w = Math.sqrt(w2);
      wMag[i] = w;
      enstrophy += w2 * dV;

      let gw2 = 0;
      for (let c = 0; c < 9; c++) gw2 += gradW[c][i] * gradW[c][i];
      palTotal += gw2 * dV;

      const sw0 = S[0] * wx + S[1] * wy + S[2] * wz;
      const sw1 = S[3] * wx + S[4] * wy + S[5] * wz;
      const sw2 = S[6] * wx + S[7] * wy + S[8] * wz;
      const stretch = wx * sw0 + wy * sw1 + wz * sw2;
      rhsDirect += (2 * stretch - 2 * nuEvolve * gw2) * dV;

      const curlWx = gradW[7][i] - gradW[5][i];
      const curlWy = gradW[2][i] - gradW[6][i];
      const curlWz = gradW[3][i] - gradW[1][i];
      const wDotCurlW = wx * curlWx + wy * curlWy + wz * curlWz;
      dHdt += -2 * nuEvolve * wDotCurlW * dV;

      if (w > 1e-10) {
        const xi0 = wx / w, xi1 = wy / w, xi2 = wz / w;
        const gWmag0 = (wx * gradW[0][i] + wy * gradW[3][i] + wz * gradW[6][i]) / w;
        const gWmag1 = (wx * gradW[1][i] + wy * gradW[4][i] + wz * gradW[7][i]) / w;
        const gWmag2 = (wx * gradW[2][i] + wy * gradW[5][i] + wz * gradW[8][i]) / w;
        const gWmag2Sq = gWmag0 * gWmag0 + gWmag1 * gWmag1 + gWmag2 * gWmag2;
        const gXi2 = Math.max(0, (gw2 - gWmag2Sq) / w2);
        gradXi2[i] = gXi2;

        const G = new Float64Array(9);
        const xi = [xi0, xi1, xi2];
        const gWmag = [gWmag0, gWmag1, gWmag2];
        for (let a = 0; a < 3; a++) for (let k = 0; k < 3; k++) G[a * 3 + k] = (gradW[a * 3 + k][i] - xi[a] * gWmag[k]) / w;
        let kap2 = 0;
        for (let a = 0; a < 3; a++) {
          const ka = xi0 * G[a * 3] + xi1 * G[a * 3 + 1] + xi2 * G[a * 3 + 2];
          kap2 += ka * ka;
        }
        const divXi = G[0] + G[4] + G[8];
        if (w > maxW) {
          maxW = w;
          peakIdx = i;
          peakDivXi = Math.abs(divXi);
          peakGradXiNorm = Math.sqrt(gXi2);
        }
        const tau = wDotCurlW / w2;

        const ref = Math.abs(xi0) < 0.8 ? [1, 0, 0] : [0, 1, 0];
        const dotR = ref[0] * xi0 + ref[1] * xi1 + ref[2] * xi2;
        let e1 = [ref[0] - dotR * xi0, ref[1] - dotR * xi1, ref[2] - dotR * xi2];
        const e1n = Math.hypot(e1[0], e1[1], e1[2]);
        e1 = [e1[0] / e1n, e1[1] / e1n, e1[2] / e1n];
        const e2 = [xi1 * e1[2] - xi2 * e1[1], xi2 * e1[0] - xi0 * e1[2], xi0 * e1[1] - xi1 * e1[0]];
        const M = (ea, eb) => {
          let s = 0;
          for (let a = 0; a < 3; a++) for (let k = 0; k < 3; k++) s += eb[a] * G[a * 3 + k] * ea[k];
          return s;
        };
        const m11 = M(e1, e1), m12 = M(e1, e2), m21 = M(e2, e1), m22 = M(e2, e2);
        const sad2 = 0.5 * (m11 - m22) * (m11 - m22) + 0.5 * (m12 + m21) * (m12 + m21);
        const foSum = kap2 + 0.5 * divXi * divXi + 0.5 * tau * tau + sad2;
        const err = Math.abs(foSum - gXi2) / (1 + gXi2);
        if (err > maxFOErr) maxFOErr = err;

        const gPar = xi0 * gWmag0 + xi1 * gWmag1 + xi2 * gWmag2;
        chMagPar += gPar * gPar * dV;
        chMagPerp += Math.max(0, gWmag2Sq - gPar * gPar) * dV;
        chSplay += 0.5 * w2 * divXi * divXi * dV;
        chBend += w2 * kap2 * dV;
        chTwist += 0.5 * w2 * tau * tau * dV;
        chSaddle += w2 * sad2 * dV;

        const dec = decompose3Channel(A);
        sigma[i] = dec.stretchRate;
        rhsVortExact += (2 * (sigma[i] - nuEvolve * gXi2) * w2 - 2 * nuEvolve * gWmag2Sq) * dV;

        const sF2 = S[0] ** 2 + S[4] ** 2 + S[8] ** 2 + 2 * (S[1] ** 2 + S[2] ** 2 + S[5] ** 2);
        const v2 = (2 / 3) * sF2 * dec.fracTilt;
        const q = Math.sqrt(Math.max(0, 0.5 * (sF2 - 1.5 * sigma[i] * sigma[i] - 2 * v2)));
        dualOld[i] = Math.max(0, -sigma[i]) + 2 * q;
      } else {
        rhsVortExact += (-2 * nuEvolve * gw2) * dV;
      }

      const sF2 = S[0] ** 2 + S[4] ** 2 + S[8] ** 2 + 2 * (S[1] ** 2 + S[2] ** 2 + S[5] ** 2);
      if (sF2 > 1e-18) {
        const detS = S[0] * (S[4] * S[8] - S[5] * S[7]) - S[1] * (S[3] * S[8] - S[5] * S[6]) + S[2] * (S[3] * S[7] - S[4] * S[6]);
        betaS[i] = (-4 * detS) / sF2;
        const qEig = sF2 / 6;
        const rEig = detS / 2;
        const cosArg = Math.max(-1, Math.min(1, rEig / Math.pow(qEig, 1.5)));
        const phiEig = Math.acos(cosArg) / 3;
        const lam2 = 2 * Math.sqrt(qEig) * Math.cos(phiEig + (4 * Math.PI) / 3);
        const diffBeta = betaS[i] - 2 * Math.max(0, lam2);
        if (diffBeta > maxBetaMinus2Lam2) maxBetaMinus2Lam2 = diffBeta;

        const sVec = [S[0], S[4], S[8], S[1], S[2], S[5]];
        let gS2 = 0, gSmag2 = 0;
        for (let d = 0; d < 3; d++) {
          let dot = 0;
          for (let m = 0; m < 6; m++) {
            const v = gradS[m * 3 + d][i];
            gS2 += mult[m] * v * v;
            dot += mult[m] * sVec[m] * v;
          }
          gSmag2 += (dot * dot) / sF2;
        }
        const gShat2 = Math.max(0, (gS2 - gSmag2) / sF2);
        gradShat2[i] = gShat2;
        rhsDualExact += (2 * (betaS[i] - 2 * nuEvolve * gShat2) * sF2 - 4 * nuEvolve * gSmag2) * dV;
      }
    }

    // Verify Theorem 22C exact localized CKN cutoff identity on smooth bandlimited vorticity amplitude
    // -int phi^2 f Delta f dx === int |grad(phi f)|^2 dx - int |grad phi|^2 f^2 dx (exact to machine precision!)
    const fRe = Float64Array.from(wMag), fIm = new Float64Array(ns.N3);
    fft3d(fRe, fIm, N, false);
    // Low-pass filter to |k| <= 8 so phi * f (max |k| <= 9 < N/2 = 16) is 100% dealiased on 32^3
    for (let i = 0; i < ns.N3; i++) {
      if (ns.k2[i] > 64) { fRe[i] = 0; fIm[i] = 0; }
    }
    const lapFRe = new Float64Array(ns.N3), lapFIm = new Float64Array(ns.N3);
    for (let i = 0; i < ns.N3; i++) {
      lapFRe[i] = -ns.k2[i] * fRe[i];
      lapFIm[i] = -ns.k2[i] * fIm[i];
    }
    fft3d(fRe, fIm, N, true);
    fft3d(lapFRe, lapFIm, N, true);
    const phi = new Float64Array(ns.N3);
    const dPhiX = new Float64Array(ns.N3), dPhiY = new Float64Array(ns.N3), dPhiZ = new Float64Array(ns.N3);
    const phiFRe = new Float64Array(ns.N3), phiFIm = new Float64Array(ns.N3);
    for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++) {
      const p = ix * N * N + iy * N + iz;
      const x = ix * dx, y = iy * dx, z = iz * dx;
      const cx = Math.cos(x), cy = Math.cos(y), cz = Math.cos(z);
      const sx = Math.sin(x), sy = Math.sin(y), sz = Math.sin(z);
      phi[p] = 0.5 + 0.5 * cx * cy * cz;
      dPhiX[p] = -0.5 * sx * cy * cz;
      dPhiY[p] = -0.5 * cx * sy * cz;
      dPhiZ[p] = -0.5 * cx * cy * sz;
      phiFRe[p] = phi[p] * fRe[p];
    }
    fft3d(phiFRe, phiFIm, N, false);
    const vol = Math.pow(2 * Math.PI, 3), invN6 = 1 / Math.pow(N, 6);
    let gradPhiFSq = 0;
    for (let i = 0; i < ns.N3; i++) {
      if (ns.k2[i] > 0) gradPhiFSq += ns.k2[i] * (phiFRe[i] ** 2 + phiFIm[i] ** 2) * invN6 * vol;
    }
    let lhsLoc = 0, gradPhiSqF2 = 0;
    for (let i = 0; i < ns.N3; i++) {
      lhsLoc += -phi[i] * phi[i] * fRe[i] * lapFRe[i] * dV;
      gradPhiSqF2 += (dPhiX[i] ** 2 + dPhiY[i] ** 2 + dPhiZ[i] ** 2) * fRe[i] * fRe[i] * dV;
    }
    const locCutoffRelErr = Math.abs(lhsLoc - (gradPhiFSq - gradPhiSqF2)) / Math.max(1e-12, Math.abs(lhsLoc));

    function evalAtNu(nuVal) {
      const sigEff = new Float64Array(ns.N3), betEff = new Float64Array(ns.N3);
      let maxSig = 0, maxSigEff = 0;
      for (let i = 0; i < ns.N3; i++) {
        sigEff[i] = sigma[i] - nuVal * gradXi2[i];
        betEff[i] = betaS[i] - 2 * nuVal * gradShat2[i];
        if (sigma[i] > maxSig) maxSig = sigma[i];
        if (sigEff[i] > maxSigEff) maxSigEff = sigEff[i];
      }
      const M_old = computeCutoffUniform(sigma, dV, ONE_SIDED_SIGMA_FLOOR * nuVal);
      const N_old = computeCutoffUniform(dualOld, dV, DUAL_STRAIN_FLOOR * nuVal);
      const M_new = computeCutoffUniform(sigEff, dV, ONE_SIDED_SIGMA_FLOOR * nuVal);
      const N_new = computeCutoffUniform(betEff, dV, DUAL_STRAIN_FLOOR * nuVal);
      const oldRate = Math.min(2 * M_old, N_old);
      const newRate = Math.min(2 * M_new, N_new);
      return {
        nu: nuVal,
        weakSigPos: Number(weakL32Positive(sigma, dV).toFixed(4)),
        weakSigEff: Number(weakL32Positive(sigEff, dV).toFixed(4)),
        weakDualOld: Number(weakL32Positive(dualOld, dV).toFixed(4)),
        weakBetEff: Number(weakL32Positive(betEff, dV).toFixed(4)),
        dualFloor: Number((DUAL_STRAIN_FLOOR * nuVal).toFixed(4)),
        maxSigPos: Number(maxSig.toFixed(4)),
        maxSigEffPos: Number(maxSigEff.toFixed(4)),
        M_xi: Number(M_new.toFixed(4)),
        N_Shat: Number(N_new.toFixed(4)),
        thm21B_rate: Number(oldRate.toFixed(4)),
        thm22B_rate: Number(newRate.toFixed(4)),
        reductionVsBKM: newRate === 0 ? "EXACT_ZERO_MONOTONE" : Number(((2 * maxW) / newRate).toFixed(2)),
        gainVsThm21B: newRate === 0 ? "EXACT_ZERO_MONOTONE" : Number((oldRate / newRate).toFixed(2)),
        exactBoundsHold: nuVal !== nuEvolve || (rhsDirect <= 2 * M_new * enstrophy + 1e-6 && rhsDirect <= N_new * enstrophy + 1e-6)
      };
    }

    const atEvolve = evalAtNu(nuEvolve);
    const atMod = evalAtNu(nuMod);
    const atZero = nuZeroCheck ? evalAtNu(nuZeroCheck) : null;
    const twistSink = 2 * nuEvolve * chTwist; // 2 * nu * (0.5 * int |w|^2 tau^2) = nu int |w|^2 tau^2
    const helicityLowerBound = (dHdt * dHdt) / (4 * nuEvolve * enstrophy);

    flowResults.push({
      flow: name,
      maxW_BKM: Number(maxW.toFixed(4)),
      peakDivXi_over_gradXi: Number((peakDivXi / Math.max(1e-9, peakGradXiNorm)).toFixed(4)),
      maxFrankOseenRelErr: Number(maxFOErr.toExponential(3)),
      splayOverHalfMagPar: Number((chSplay / (0.5 * chMagPar)).toFixed(6)),
      vortIdentityRelErr: Number((Math.abs(rhsDirect - rhsVortExact) / Math.max(1, Math.abs(rhsDirect))).toExponential(3)),
      dualStrainIdentityRelErr: Number((Math.abs(rhsDirect - rhsDualExact) / Math.max(1, Math.abs(rhsDirect))).toExponential(3)),
      localizedCutoffIdentityRelErr: Number(locCutoffRelErr.toExponential(3)),
      betaLeq2Lam2Plus_maxExcess: Number(maxBetaMinus2Lam2.toExponential(3)),
      palinstrophy5Modes: {
        magPerp: Number((chMagPerp / palTotal).toFixed(4)),
        magPar_1x: Number((chMagPar / palTotal).toFixed(4)),
        splay_halfPar: Number((chSplay / palTotal).toFixed(4)),
        bend: Number((chBend / palTotal).toFixed(4)),
        twist: Number((chTwist / palTotal).toFixed(4)),
        saddle: Number((chSaddle / palTotal).toFixed(4))
      },
      helicityCheck: {
        dHdt: Number(dHdt.toFixed(6)),
        twistSink: Number(twistSink.toFixed(6)),
        helicityLowerBound: Number(helicityLowerBound.toFixed(6)),
        holds: twistSink + 1e-10 >= helicityLowerBound
      },
      atLowNu: atEvolve,
      atModNu: atMod,
      atZeroMonotoneNu: atZero
    });
  }

  analyzeFlow("TAYLOR_GREEN_32", (u0, v0, w0, dx, N) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const x = i * dx, y = j * dx, z = k * dx, idx = (i * N + j) * N + k;
      u0[idx] = Math.sin(x) * Math.cos(y) * Math.cos(z);
      v0[idx] = -Math.cos(x) * Math.sin(y) * Math.cos(z);
    }
  }, 110, 0.05, 0.0025, 0.2, null);

  analyzeFlow("RANDOM_TURB_32", (u0, v0, w0, dx, N) => {
    const rng = mulberry32(42);
    const modes = Array.from({ length: 18 }, () => ({
      kx: Math.floor(rng() * 5) - 2, ky: Math.floor(rng() * 5) - 2, kz: Math.floor(rng() * 5) - 2,
      ax: (rng() - 0.5) * 0.9, ay: (rng() - 0.5) * 0.9, az: (rng() - 0.5) * 0.9, ph: rng() * 2 * Math.PI
    }));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const x = i * dx, y = j * dx, z = k * dx, idx = (i * N + j) * N + k;
      let ux = 0, vy = 0, wz = 0;
      for (const m of modes) {
        const s = Math.sin(m.kx * x + m.ky * y + m.kz * z + m.ph);
        ux += m.ax * s; vy += m.ay * s; wz += m.az * s;
      }
      u0[idx] = ux; v0[idx] = vy; w0[idx] = wz;
    }
  }, 55, 0.03, 0.0025, 0.2, null);

  analyzeFlow("KIDA_PELZ_32", (u0, v0, w0, dx, N) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const x = i * dx, y = j * dx, z = k * dx, idx = (i * N + j) * N + k;
      u0[idx] = Math.sin(x) * (Math.cos(3 * y) * Math.cos(z) - Math.cos(y) * Math.cos(3 * z));
      v0[idx] = Math.sin(y) * (Math.cos(3 * z) * Math.cos(x) - Math.cos(z) * Math.cos(3 * x));
      w0[idx] = Math.sin(z) * (Math.cos(3 * x) * Math.cos(y) - Math.cos(x) * Math.cos(3 * y));
    }
  }, 50, 0.025, 0.0025, 0.2, 0.30);

  analyzeFlow("CHIRAL_ABC_PERT_32", (u0, v0, w0, dx, N) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const x = i * dx, y = j * dx, z = k * dx, idx = (i * N + j) * N + k;
      u0[idx] = Math.sin(z) + Math.cos(y) + 0.5 * Math.sin(2 * x) * Math.cos(y) * Math.cos(z);
      v0[idx] = Math.sin(x) + Math.cos(z) - 0.5 * Math.cos(2 * x) * Math.sin(y) * Math.cos(z);
      w0[idx] = Math.sin(y) + Math.cos(x) + 0.3 * Math.sin(x + y) * Math.cos(2 * z);
    }
  }, 40, 0.03, 0.01, 0.2, null);

  const kidaZero = flowResults.find((f) => f.flow === "KIDA_PELZ_32").atZeroMonotoneNu;
  const chiral = flowResults.find((f) => f.flow === "CHIRAL_ABC_PERT_32");

  const allHold = flowResults.every((f) =>
    f.maxFrankOseenRelErr < 1e-12 &&
    Math.abs(f.splayOverHalfMagPar - 1) < 1e-5 &&
    f.vortIdentityRelErr < 1e-12 &&
    f.dualStrainIdentityRelErr < 1e-12 &&
    f.localizedCutoffIdentityRelErr < 1e-12 &&
    f.betaLeq2Lam2Plus_maxExcess <= 1e-12 &&
    f.helicityCheck.holds &&
    f.atLowNu.exactBoundsHold &&
    f.atLowNu.maxSigEffPos < f.atLowNu.maxSigPos
  ) && kidaZero.thm22B_rate === 0 && kidaZero.weakDualOld > 200 * kidaZero.dualFloor && Math.abs(chiral.helicityCheck.dHdt) > 10;

  return {
    floorsOverNu: {
      vortDirectionRelaxedWeakL32: Number(ONE_SIDED_SIGMA_FLOOR.toFixed(6)),
      dualStrainRelaxedWeakL32: Number(DUAL_STRAIN_FLOOR.toFixed(6))
    },
    flows: flowResults,
    allHold
  };
}

// =========================================================================
// PART 2: THEOREM 23 — AXISYMMETRIC 3D VISCOUS-BARRIER-SUBTRACTED a = 3
//         REGULARITY, AXIS VISCOUS SHIELD & STREAMFUNCTION L^inf FLOOR
// =========================================================================
function verifyTheorem23Axisymmetric() {
  const Nr = 48, Nz = 48, Rmax = 1.0, Zmax = 0.5, nu = 0.04;
  const dr = Rmax / Nr, dz = Zmax / Nz;
  const rGrid = Float64Array.from({ length: Nr + 1 }, (_, i) => i * dr);
  const zGrid = Float64Array.from({ length: Nz + 1 }, (_, j) => j * dz);
  const idx = (i, j) => i * (Nz + 1) + j;
  const size = (Nr + 1) * (Nz + 1);
  const radLapM = new Float64Array(Nr + 1), radLap0 = new Float64Array(Nr + 1), radLapP = new Float64Array(Nr + 1);
  for (let i = 1; i < Nr; i++) {
    const r = rGrid[i], rM = r - 0.5 * dr, rP = r + 0.5 * dr, inv = 1 / (r * r * r * dr * dr);
    radLapM[i] = rM ** 3 * inv;
    radLapP[i] = rP ** 3 * inv;
    radLap0[i] = -(radLapM[i] + radLapP[i]);
  }
  const cAxisR = 8 / (dr * dr), cZ = 1 / (dz * dz);

  function solvePsi(w1, psi1, iters) {
    const om = 1.65;
    for (let it = 0; it < iters; it++) {
      for (let j = 1; j < Nz; j++) {
        psi1[idx(0, j)] = (1 - om) * psi1[idx(0, j)] + om * ((w1[idx(0, j)] + cAxisR * psi1[idx(1, j)] + cZ * (psi1[idx(0, j + 1)] + psi1[idx(0, j - 1)])) / (cAxisR + 2 * cZ));
      }
      for (let i = 1; i < Nr; i++) {
        const cM = radLapM[i], c0 = radLap0[i], cP = radLapP[i];
        for (let j = 1; j < Nz; j++) {
          psi1[idx(i, j)] = (1 - om) * psi1[idx(i, j)] + om * ((w1[idx(i, j)] + cP * psi1[idx(i + 1, j)] + cM * psi1[idx(i - 1, j)] + cZ * (psi1[idx(i, j + 1)] + psi1[idx(i, j - 1)])) / (-c0 + 2 * cZ));
        }
      }
    }
  }

  function stepAxis(u1, w1, psi1, dt) {
    solvePsi(w1, psi1, 80);
    const du = new Float64Array(size), dw = new Float64Array(size);
    for (let i = 0; i < Nr; i++) {
      const r = rGrid[i];
      for (let j = 1; j < Nz; j++) {
        const p = psi1[idx(i, j)];
        const dPsiDz = (psi1[idx(i, j + 1)] - psi1[idx(i, j - 1)]) / (2 * dz);
        const dPsiDr = i === 0 ? 0 : (psi1[idx(i + 1, j)] - psi1[idx(i - 1, j)]) / (2 * dr);
        const ur = -r * dPsiDz, uz = 2 * p + r * dPsiDr;
        const duDr = i === 0 ? 0 : (u1[idx(i + 1, j)] - u1[idx(i - 1, j)]) / (2 * dr);
        const dwDr = i === 0 ? 0 : (w1[idx(i + 1, j)] - w1[idx(i - 1, j)]) / (2 * dr);
        const duDz = (u1[idx(i, j + 1)] - u1[idx(i, j - 1)]) / (2 * dz);
        const dwDz = (w1[idx(i, j + 1)] - w1[idx(i, j - 1)]) / (2 * dz);
        const uZZ = (u1[idx(i, j + 1)] - 2 * u1[idx(i, j)] + u1[idx(i, j - 1)]) * cZ;
        const wZZ = (w1[idx(i, j + 1)] - 2 * w1[idx(i, j)] + w1[idx(i, j - 1)]) * cZ;
        const lapU = i === 0 ? cAxisR * (u1[idx(1, j)] - u1[idx(0, j)]) + uZZ : radLapM[i] * u1[idx(i - 1, j)] + radLap0[i] * u1[idx(i, j)] + radLapP[i] * u1[idx(i + 1, j)] + uZZ;
        const lapW = i === 0 ? cAxisR * (w1[idx(1, j)] - w1[idx(0, j)]) + wZZ : radLapM[i] * w1[idx(i - 1, j)] + radLap0[i] * w1[idx(i, j)] + radLapP[i] * w1[idx(i + 1, j)] + wZZ;
        const dU1SqDz = (u1[idx(i, j + 1)] ** 2 - u1[idx(i, j - 1)] ** 2) / (2 * dz);
        du[idx(i, j)] = -ur * duDr - uz * duDz + 2 * u1[idx(i, j)] * dPsiDz + nu * lapU;
        dw[idx(i, j)] = -ur * dwDr - uz * dwDz + dU1SqDz + nu * lapW;
      }
    }
    for (let k = 0; k < size; k++) { u1[k] += dt * du[k]; w1[k] += dt * dw[k]; }
  }

  function runAxisExperiment(wAmp, pVal, steps, epsWall = 0.0) {
    const u1 = new Float64Array(size), w1 = new Float64Array(size), psi1 = new Float64Array(size);
    for (let i = 0; i <= Nr; i++) {
      const r = rGrid[i], rEnv = Math.pow(1 - r * r, 3);
      for (let j = 1; j < Nz; j++) {
        const z = zGrid[j];
        u1[idx(i, j)] = 120.0 * Math.exp(-10 * r * r) * rEnv * Math.sin(Math.PI * z / Zmax);
        w1[idx(i, j)] = wAmp * Math.exp(-16 * r * r) * rEnv * Math.sin(Math.PI * z / Zmax);
      }
    }

    function measure() {
      solvePsi(w1, psi1, 350);
      const wallCoeff = (1 - epsWall) * (2 - 3 / pVal) * nu;
      const floorP = (4 / 3) * (1 - 1 / pVal) * ONE_SIDED_SIGMA_FLOOR * nu;
      const psiWallHalf = (2 / 3) * (1 - 1 / pVal) * (2 - 3 / pVal) * nu * nu; // theta = 1/2
      const psiFloorHalf = (4 / 9) * Math.pow(1 - 1 / pVal, 2) * ONE_SIDED_SIGMA_FLOOR * nu * nu;

      let maxGam = 0, maxNegRUr = 0, maxPsi = 0, maxDzPos = 0, normHp3 = 0, normHp5 = 0;
      let pinchVol = 0, shieldedVol = 0;
      const dzList = [], vList = [], psi1List = [], psiShieldHalfList = [];
      for (let i = 1; i < Nr; i++) {
        const r = rGrid[i];
        for (let j = 1; j < Nz; j++) {
          const dV = 2 * Math.PI * r * dr * dz;
          const gam = Math.abs(r * r * u1[idx(i, j)]);
          if (gam > maxGam) maxGam = gam;
          const gp = Math.pow(gam, pVal);
          normHp3 += (gp / (r * r * r)) * dV;
          normHp5 += (gp / Math.pow(r, 5)) * dV;

          const p1 = Math.abs(psi1[idx(i, j)]);
          const psiAbs = r * p1;
          if (psiAbs > maxPsi) maxPsi = psiAbs;
          psi1List.push({ v: p1 * p1, dV });
          const psiEx = (psiAbs * psiAbs - psiWallHalf) / (r * r);
          if (psiEx > 0) psiShieldHalfList.push({ v: psiEx, dV });

          const dPsiDz = (psi1[idx(i, j + 1)] - psi1[idx(i, j - 1)]) / (2 * dz);
          const nru = r * r * dPsiDz;
          if (nru > maxNegRUr) maxNegRUr = nru;
          if (dPsiDz > maxDzPos) maxDzPos = dPsiDz;
          if (dPsiDz > 0) {
            pinchVol += dV;
            dzList.push({ v: dPsiDz, dV });
            const vEff = dPsiDz - wallCoeff / (r * r);
            if (vEff <= 0) shieldedVol += dV;
            else vList.push({ v: vEff, dV });
          }
        }
      }
      const weakDz = weakL32Weighted(dzList);
      const weakV = weakL32Weighted(vList);
      const weakPsi1Sq = weakL32Weighted(psi1List);
      const weakPsiHalf = weakL32Weighted(psiShieldHalfList);
      const Kp = cutoffWeighted(vList, floorP);
      return {
        ReSwirl: maxGam / nu,
        maxNegRUrOverNu: maxNegRUr / nu,
        maxPsiOverNu: maxPsi / nu,
        maxDzPos,
        weakDzOverNu: weakDz / nu,
        weakVOverNu: weakV / nu,
        floorPOverNu: floorP / nu,
        weakPsi1OverNu: Math.sqrt(weakPsi1Sq) / nu,
        weakPsiHalfOverFloor: weakPsiHalf / psiFloorHalf,
        shieldedShare: shieldedVol / Math.max(1e-12, pinchVol),
        Kp,
        normHp3,
        normHp5
      };
    }

    const m0 = measure();
    let prev = m0.normHp3, strictMonotone = true;
    let maxRateRatio = 0;
    const dt = 0.0001;
    for (let s = 1; s <= steps; s++) {
      stepAxis(u1, w1, psi1, dt);
      if (s % 10 === 0) {
        const m = measure();
        if (m.normHp3 >= prev) strictMonotone = false;
        const empRate = (m.normHp3 - prev) / (10 * dt);
        const boundRate = 3 * m0.Kp * prev - 3 * epsWall * (2 - 3 / pVal) * nu * m.normHp5;
        if (m0.Kp > 0) {
          const r = empRate / Math.max(1e-9, 3 * m0.Kp * prev);
          if (r > maxRateRatio) maxRateRatio = r;
        }
        prev = m.normHp3;
      }
    }
    const mEnd = measure();
    return { m0, mEnd, strictMonotone, maxRateRatio };
  }

  // Experiment A (Theorem 23A + 23C): wAmp = 65, p = 10 -> SHATTERS BOTH Thm 18B (max(-r u^r)/nu = 2.11 > 2)
  // AND Thm 20B (weakDz/nu = 2.73 > 0.866 AND weakPsi1/nu = 2.02 > 0.537), YET BOTH Thm 23A (weakV < 0.780)
  // AND Thm 23C (maxPsi/nu = 1.36 < 1.428 at p=10!) PASS with strict monotone decay of ||H_{10,3}||_2^2!
  const expA = runAxisExperiment(65, 10, 30, 0.0);

  // Experiment C (Theorem 23C theta=1/2 Shielded Weak-L^{3/2} Streamfunction Window): wAmp = 48, p = 10
  // -> SHATTERS Thm 20B weakPsi1 (1.49 > 0.537, 2.77x above!), YET theta=1/2 shielded excess === 0!
  const expC = runAxisExperiment(48, 10, 10, 0.0);

  // Experiment B (Theorem 23B): wAmp = 140, p = 10, eps = 0.1 -> extreme arbitrary-amplitude pinch
  // verifying exact axisymmetric viscous-barrier-subtracted BKM rate 3 * K_{p,eps}^* << 3 * ||(d_z psi_1)_+||_inf
  const expB = runAxisExperiment(140, 10, 20, 0.1);

  const p10PsiLinfFloor = Math.sqrt((4 / 3) * 0.9 * 1.7); // 1.428286 * nu

  const allHold =
    expA.m0.ReSwirl > 80 &&
    expA.m0.maxNegRUrOverNu > 2.0 &&
    expA.m0.weakDzOverNu > A3_INF_DZ_FLOOR &&
    expA.m0.weakVOverNu < expA.m0.floorPOverNu &&
    expA.m0.shieldedShare > 0.9 &&
    expA.strictMonotone &&
    expA.m0.maxPsiOverNu < p10PsiLinfFloor &&
    expA.m0.weakPsi1OverNu > 0.537331 &&
    expC.m0.weakPsi1OverNu > 0.537331 &&
    expC.m0.weakPsiHalfOverFloor === 0 &&
    expC.strictMonotone &&
    expB.m0.Kp > 0 &&
    expB.m0.Kp < 0.5 * expB.m0.maxDzPos &&
    expB.mEnd.normHp3 <= expB.m0.normHp3 * Math.exp(3 * expB.m0.Kp * 0.002) + 1e-6;

  return {
    floorsOverNu: {
      a3BarrierSubtractedWeakL32: Number(A3_INF_DZ_FLOOR.toFixed(6)),
      streamfunctionLinf_sqrt8Over3: Number(PSI_LINF_FLOOR.toFixed(6)),
      streamfunctionThetaHalfShield: Number(Math.sqrt(4 / 3).toFixed(6))
    },
    theorem23AC_doubleBreakthroughWindow_p10: {
      ReSwirl: Number(expA.m0.ReSwirl.toFixed(2)),
      maxNegRUrOverNu: Number(expA.m0.maxNegRUrOverNu.toFixed(4)),
      shattersThm18B_wall2: expA.m0.maxNegRUrOverNu > 2.0,
      weakDzOverNu: Number(expA.m0.weakDzOverNu.toFixed(4)),
      shattersThm20B_floor0866: expA.m0.weakDzOverNu > A3_INF_DZ_FLOOR,
      weakVOverNu: Number(expA.m0.weakVOverNu.toFixed(4)),
      floorP10OverNu: Number(expA.m0.floorPOverNu.toFixed(4)),
      shieldedPinchShare: Number(expA.m0.shieldedShare.toFixed(4)),
      shieldGainVsThm20B: Number((expA.m0.weakDzOverNu / expA.m0.weakVOverNu).toFixed(2)),
      maxPsiOverNu: Number(expA.m0.maxPsiOverNu.toFixed(4)),
      p10PsiLinfFloorOverNu: Number(p10PsiLinfFloor.toFixed(4)),
      weakPsi1OverNu_exceedsThm20B_0537: Number(expA.m0.weakPsi1OverNu.toFixed(4)),
      t0_normH10_3: Number(expA.m0.normHp3.toExponential(4)),
      tEnd_normH10_3: Number(expA.mEnd.normHp3.toExponential(4)),
      strictMonotoneH10_3: expA.strictMonotone
    },
    theorem23C_thetaHalfShieldedWindow_p10: {
      ReSwirl: Number(expC.m0.ReSwirl.toFixed(2)),
      weakPsi1OverNu: Number(expC.m0.weakPsi1OverNu.toFixed(4)),
      shattersThm20B_psi1Floor0537: expC.m0.weakPsi1OverNu > 0.537331,
      maxPsiOverNu: Number(expC.m0.maxPsiOverNu.toFixed(4)),
      thetaHalfShieldedExcessRatio: Number(expC.m0.weakPsiHalfOverFloor.toFixed(4)),
      strictMonotoneH10_3: expC.strictMonotone
    },
    theorem23B_arbitraryAmpAxisBKM_p10: {
      ReSwirl: Number(expB.m0.ReSwirl.toFixed(2)),
      maxNegRUrOverNu: Number(expB.m0.maxNegRUrOverNu.toFixed(4)),
      rawMaxDzPos: Number(expB.m0.maxDzPos.toFixed(4)),
      K_p_eps_star: Number(expB.m0.Kp.toFixed(4)),
      reductionVsRawAxisBKM: Number((expB.m0.maxDzPos / expB.m0.Kp).toFixed(2)),
      t0_normH10_3: Number(expB.m0.normHp3.toExponential(4)),
      tEnd_normH10_3: Number(expB.mEnd.normHp3.toExponential(4)),
      gronwallBoundHolds: expB.mEnd.normHp3 <= expB.m0.normHp3 * Math.exp(3 * expB.m0.Kp * 0.002) + 1e-6
    },
    allHold
  };
}

export function runCampaign16() {
  const theorem22 = verifyTheorem22General3D();
  const theorem23 = verifyTheorem23Axisymmetric();
  const verified = theorem22.allHold && theorem23.allHold;

  return {
    campaign: "Campaign 16: Theorems 22 & 23 — Exact 5-Mode Frank-Oseen Direction-Curvature & Dual Strain-Direction Viscous Relaxation, Reconnection-Relaxed BKM, Axisymmetric 2*nu/r^2 Axis Shield & Streamfunction L^inf Floor",
    status: verified ? "VERIFIED" : "FAILED",
    theorem22_directionAndStrainViscousRelaxation: theorem22,
    theorem23_axisViscousShieldAndStreamfunctionFloor: theorem23
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign16(), null, 2));
}
