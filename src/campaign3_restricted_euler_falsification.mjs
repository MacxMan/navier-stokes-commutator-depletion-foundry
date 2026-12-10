/**
 * CAMPAIGN 3: VIEILLEFOSSE RESTRICTED EULER FALSIFICATION VS REAL 3D PRESSURE HESSIAN
 * ===================================================================================
 * Contrasts local Vieillefosse Restricted Euler (dA/dt = -A^2 + (1/3)tr(A^2)I,
 * dropping the anisotropic non-local pressure Hessian H_p) against real 16^3
 * unforced 3D Navier-Stokes on Taylor-Green:
 *
 *  - Falsifies the naive hypothesis "finite-time blowup requires Ch3 -> 0":
 *    Restricted Euler blows up >500x in finite time while locking Ch3 = 87.76%,
 *    Ch1 = 12.24%, and killing Tilting (Ch2 -> 0.0000).
 *  - Demonstrates that in real 3D NS, the non-local pressure Hessian breaks the
 *    Vieillefosse zero-tilt lock and sustains the [S, Omega] commutator shield.
 *
 * Author: macxman
 */

import { NavierStokes3D, decompose3Channel, fft3d, makeDeterministicRNG, randn } from "./core/fft3dNavierStokes.mjs";

function rhsRestrictedEuler(A) {
  const out = new Float64Array(9);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0;
      for (let k = 0; k < 3; k++) s += A[i * 3 + k] * A[k * 3 + j];
      out[i * 3 + j] = -s;
    }
  }
  const tr = (out[0] + out[4] + out[8]) / 3;
  out[0] -= tr; out[4] -= tr; out[8] -= tr;
  return out;
}

function auditNS16(ns) {
  const N = ns.N, N2 = N * N, N3 = N * N * N;
  const gradU = Array.from({ length: 9 }, () => new Float64Array(N3));
  const tmpIm = new Float64Array(N3);
  for (let c = 0; c < 3; c++) {
    for (let dir = 0; dir < 3; dir++) {
      const out = gradU[c * 3 + dir];
      for (let ix = 0; ix < N; ix++) {
        const kx = ns.k[ix];
        for (let iy = 0; iy < N; iy++) {
          const ky = ns.k[iy];
          for (let iz = 0; iz < N; iz++) {
            const kz = ns.k[iz];
            const idx = ix * N2 + iy * N + iz;
            const kd = dir === 0 ? kx : dir === 1 ? ky : kz;
            out[idx] = -kd * ns.uIm[c][idx];
            tmpIm[idx] = kd * ns.uRe[c][idx];
          }
        }
      }
      fft3d(out, tmpIm, N, true);
    }
  }
  const M = new Float64Array(9);
  const wArr = new Float64Array(N3);
  const dCache = new Array(N3);
  let maxW = 0, peakD = null;
  for (let idx = 0; idx < N3; idx++) {
    for (let m = 0; m < 9; m++) M[m] = gradU[m][idx];
    const d = decompose3Channel(M);
    dCache[idx] = d;
    wArr[idx] = d.wNorm;
    if (d.wNorm > maxW) { maxW = d.wNorm; peakD = d; }
  }
  const sortedW = Float64Array.from(wArr).sort();
  const thresh99 = sortedW[Math.floor(0.99 * N3)];
  let c1 = 0, c2 = 0, c3 = 0, cb = 0;
  for (let idx = 0; idx < N3; idx++) {
    if (wArr[idx] >= thresh99) {
      c1 += dCache[idx].ch1Stretch2;
      c2 += dCache[idx].ch2Tilt2;
      c3 += dCache[idx].ch3Commutator;
      cb += dCache[idx].budget23S2;
    }
  }
  return {
    maxW,
    coreCh1: c1 / cb,
    coreCh2: c2 / cb,
    coreCh3: c3 / cb,
    peakCh3: peakD.fracComm
  };
}

export function runCampaign3() {
  // 1. Restricted Euler ODE from generic trace-free 3D gradient
  let A = new Float64Array([0.45, -0.75, 0.25, 0.95, -0.15, -0.35, -0.2, 0.55, -0.3]);
  const d0 = decompose3Channel(A);
  let t = 0, dLast = d0;
  for (let step = 0; step < 8000; step++) {
    const normA = Math.sqrt(A.reduce((acc, v) => acc + v * v, 0));
    const dt = Math.min(0.01, 0.015 / Math.max(1, normA));
    const k1 = rhsRestrictedEuler(A);
    const A2 = A.map((v, i) => v + 0.5 * dt * k1[i]);
    const k2 = rhsRestrictedEuler(A2);
    const A3 = A.map((v, i) => v + 0.5 * dt * k2[i]);
    const k3 = rhsRestrictedEuler(A3);
    const A4 = A.map((v, i) => v + dt * k3[i]);
    const k4 = rhsRestrictedEuler(A4);
    A = A.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    t += dt;
    dLast = decompose3Channel(A);
    if (dLast.wNorm / d0.wNorm > 500) break;
  }

  // 2. Real 16^3 Taylor-Green NS (t = 5.5)
  const N = 16, N2 = N * N, N3 = N * N * N;
  const nsTG = new NavierStokes3D(N, 0.005);
  const ux = new Float64Array(N3), uy = new Float64Array(N3), uz = new Float64Array(N3);
  for (let ix = 0; ix < N; ix++) {
    const x = (2 * Math.PI * ix) / N;
    for (let iy = 0; iy < N; iy++) {
      const y = (2 * Math.PI * iy) / N;
      for (let iz = 0; iz < N; iz++) {
        const z = (2 * Math.PI * iz) / N;
        const idx = ix * N2 + iy * N + iz;
        ux[idx] = Math.sin(x) * Math.cos(y) * Math.cos(z);
        uy[idx] = -Math.cos(x) * Math.sin(y) * Math.cos(z);
      }
    }
  }
  nsTG.setPhysicalField(ux, uy, uz);
  for (let s = 0; s < 110; s++) nsTG.stepRK4(0.05);
  const tg = auditNS16(nsTG);

  // 3. Real 16^3 Generic Isotropic Turbulence (non-local Hess(p) breaks zero-tilt lock!)
  const nsTurb = new NavierStokes3D(N, 0.005);
  const rng = makeDeterministicRNG(161601);
  for (let ix = 0; ix < N; ix++) {
    const kx = nsTurb.k[ix];
    for (let iy = 0; iy < N; iy++) {
      const ky = nsTurb.k[iy];
      for (let iz = 0; iz < N; iz++) {
        const kz = nsTurb.k[iz];
        const k2 = kx * kx + ky * ky + kz * kz;
        if (k2 >= 1 && k2 <= 9) {
          const idx = ix * N2 + iy * N + iz;
          const negIdx = ((N - ix) % N) * N2 + ((N - iy) % N) * N + ((N - iz) % N);
          if (idx <= negIdx) {
            const amp = Math.exp(-0.25 * k2);
            for (let c = 0; c < 3; c++) {
              const r = amp * randn(rng);
              const im = idx === negIdx ? 0 : amp * randn(rng);
              nsTurb.uRe[c][idx] = r; nsTurb.uIm[c][idx] = im;
              nsTurb.uRe[c][negIdx] = r; nsTurb.uIm[c][negIdx] = -im;
            }
          }
        }
      }
    }
  }
  nsTurb.projectLeray(nsTurb.uRe, nsTurb.uIm);
  let e = 0;
  for (let i = 0; i < N3; i++) {
    e += 0.5 * (nsTurb.uRe[0][i] ** 2 + nsTurb.uIm[0][i] ** 2 + nsTurb.uRe[1][i] ** 2 + nsTurb.uIm[1][i] ** 2 + nsTurb.uRe[2][i] ** 2 + nsTurb.uIm[2][i] ** 2) / (N3 * N3);
  }
  const sc = Math.sqrt(0.5 / e);
  for (let c = 0; c < 3; c++) for (let i = 0; i < N3; i++) { nsTurb.uRe[c][i] *= sc; nsTurb.uIm[c][i] *= sc; }
  for (let s = 0; s < 50; s++) nsTurb.stepRK4(0.03);
  const turb = auditNS16(nsTurb);

  const reAmp = dLast.wNorm / d0.wNorm;
  const passed =
    reAmp > 500 &&
    dLast.fracTilt < 1e-4 &&
    dLast.fracComm > 0.80 &&
    tg.maxW < 10 &&
    tg.coreCh3 > 0.50 &&
    turb.maxW < 15 &&
    turb.coreCh2 > 0.02 &&
    turb.coreCh3 > 0.70;

  return {
    campaign: "CAMPAIGN_3_RESTRICTED_EULER_FALSIFICATION",
    status: passed ? "VERIFIED" : "FAILED",
    restrictedEulerBlowup: {
      blowupTime: Number(t.toFixed(4)),
      vorticityAmp: Number(reAmp.toFixed(2)),
      asymptoticCh1Stretch: Number(dLast.fracStretch.toFixed(4)),
      asymptoticCh2Tilt: Number(dLast.fracTilt.toFixed(6)),
      asymptoticCh3Commutator: Number(dLast.fracComm.toFixed(4))
    },
    real3DNavierStokesTG16: {
      tEnd: 5.5,
      maxVorticity: Number(tg.maxW.toFixed(3)),
      top1PctCoreCh1Stretch: Number(tg.coreCh1.toFixed(4)),
      top1PctCoreCh2Tilt: Number(tg.coreCh2.toFixed(4)),
      top1PctCoreCh3Commutator: Number(tg.coreCh3.toFixed(4))
    },
    real3DNavierStokesIsotropic16: {
      tEnd: 1.5,
      maxVorticity: Number(turb.maxW.toFixed(3)),
      top1PctCoreCh1Stretch: Number(turb.coreCh1.toFixed(4)),
      top1PctCoreCh2Tilt: Number(turb.coreCh2.toFixed(4)),
      top1PctCoreCh3Commutator: Number(turb.coreCh3.toFixed(4))
    }
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign3(), null, 2));
}
