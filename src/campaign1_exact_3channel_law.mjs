/**
 * CAMPAIGN 1: EXACT 3-CHANNEL INCOMPRESSIBLE COMMUTATOR-DEPLETION LAW
 * ===================================================================
 * Certifies the exact pointwise algebraic identity for ANY trace-free 3x3
 * velocity gradient A = grad u (div u = 0, omega != 0):
 *
 *   sigma_stretch^2 + |P_{xi^perp}(S xi)|^2 + (1/12) ||[A, A^T]||_F^2 / ||Omega||_F^2 = (2/3) ||S||_F^2
 *
 * Equivalently, defining f_comm = ||[A, A^T]||_F^2 / (8 ||S||_F^2 ||Omega||_F^2) in [0, 1]:
 *   |omega^T S omega| = sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm - f_tilt)
 *                    <= sqrt(2/3) ||S||_F |omega|^2 sqrt(1 - f_comm)
 *
 * Tests:
 *  1. 10,000 deterministic random trace-free 3x3 gradients
 *  2. Exact uniaxial vortex alignment extreme (Ch1 = 1, Ch2 = 0, Ch3 = 0)
 *  3. Exact planar shear / intermediate-eigenvector extreme (Ch1 = 0, Ch2 = 0, Ch3 = 1)
 *  4. Live 16^3 Taylor-Green 3D pseudo-spectral Navier-Stokes field (4,096 grid points)
 *
 * Author: macxman
 */

import { NavierStokes3D, decompose3Channel, fft3d, makeDeterministicRNG, randn } from "./core/fft3dNavierStokes.mjs";

export function runCampaign1() {
  const rng = makeDeterministicRNG(20261210);
  const A = new Float64Array(9);
  let maxIdErrRandom = 0;
  let boundViolations = 0;
  let sumCh1 = 0, sumCh2 = 0, sumCh3 = 0;

  const SAMPLES = 10000;
  for (let s = 0; s < SAMPLES; s++) {
    for (let i = 0; i < 9; i++) A[i] = randn(rng);
    const tr3 = (A[0] + A[4] + A[8]) / 3;
    A[0] -= tr3; A[4] -= tr3; A[8] -= tr3;
    const d = decompose3Channel(A);
    if (d.identityRelErr > maxIdErrRandom) maxIdErrRandom = d.identityRelErr;
    const rhsCap = Math.sqrt(2 / 3) * Math.sqrt(d.normS2) * d.wNorm * d.wNorm * Math.sqrt(Math.max(0, 1 - d.fracComm));
    if (Math.abs(d.stretchRate) * d.wNorm * d.wNorm > rhsCap * (1 + 1e-12)) boundViolations++;
    sumCh1 += d.fracStretch;
    sumCh2 += d.fracTilt;
    sumCh3 += d.fracComm;
  }

  // Exact extreme 1: Uniaxial axisymmetric stretching along z (S = diag(-1, -1, 2), omega = (0, 0, 2))
  const uniaxial = decompose3Channel(new Float64Array([-1, -1, 0, 1, -1, 0, 0, 0, 2]));
  // Exact extreme 2: Planar shear / intermediate-eigenvector alignment (S = diag(1, -1, 0), omega = (0, 0, 2))
  const planar = decompose3Channel(new Float64Array([1, -1, 0, 1, -1, 0, 0, 0, 0]));

  // Live 16^3 Taylor-Green 3D Navier-Stokes check
  const N = 16, N2 = N * N, N3 = N * N * N;
  const ns = new NavierStokes3D(N, 0.005);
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
  ns.setPhysicalField(ux, uy, uz);
  for (let step = 0; step < 20; step++) ns.stepRK4(0.05);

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

  let maxIdErrTG16 = 0, maxDivTG16 = 0;
  for (let idx = 0; idx < N3; idx++) {
    const div = Math.abs(gradU[0][idx] + gradU[4][idx] + gradU[8][idx]);
    if (div > maxDivTG16) maxDivTG16 = div;
    for (let m = 0; m < 9; m++) A[m] = gradU[m][idx];
    const d = decompose3Channel(A);
    if (d.identityRelErr > maxIdErrTG16) maxIdErrTG16 = d.identityRelErr;
  }

  const passed =
    maxIdErrRandom < 1e-13 &&
    boundViolations === 0 &&
    Math.abs(uniaxial.fracStretch - 1) < 1e-14 &&
    Math.abs(uniaxial.fracComm) < 1e-14 &&
    Math.abs(planar.fracComm - 1) < 1e-14 &&
    Math.abs(planar.fracStretch) < 1e-14 &&
    maxIdErrTG16 < 1e-13 &&
    maxDivTG16 < 1e-14;

  return {
    campaign: "CAMPAIGN_1_EXACT_3CHANNEL_LAW",
    status: passed ? "VERIFIED" : "FAILED",
    randomSamples: SAMPLES,
    maxIdentityRelErrRandom: Number(maxIdErrRandom.toExponential(2)),
    boundViolations,
    randomIsotropicMeans: {
      ch1Stretch: Number((sumCh1 / SAMPLES).toFixed(4)),
      ch2Tilt: Number((sumCh2 / SAMPLES).toFixed(4)),
      ch3Commutator: Number((sumCh3 / SAMPLES).toFixed(4))
    },
    extremes: {
      uniaxialStretchLock: { ch1: Number(uniaxial.fracStretch.toFixed(6)), ch3: Number(uniaxial.fracComm.toFixed(6)) },
      planarCommutatorLock: { ch1: Number(planar.fracStretch.toFixed(6)), ch3: Number(planar.fracComm.toFixed(6)) }
    },
    liveTaylorGreen16: {
      maxDivU: Number(maxDivTG16.toExponential(2)),
      maxIdentityRelErr: Number(maxIdErrTG16.toExponential(2))
    }
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign1(), null, 2));
}
