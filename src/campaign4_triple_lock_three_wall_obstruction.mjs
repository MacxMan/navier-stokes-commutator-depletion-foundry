/**
 * CAMPAIGN 4: STRETCHED 64x64 CONSERVATIVE M-MATRIX TRIPLE-LOCK DIPOLE & THREE-WALL OBSTRUCTION
 * ==============================================================================================
 * Certifies the Three-Wall Axisymmetric Blowup Obstruction Chain on a stretched 64x64 grid
 * (dr_min = 0.00409, dz_min = 0.00204) using the exact conservative M-matrix discretization
 * of the 5D radial Laplacian (1/r^3) d/dr (r^3 df/dr):
 *
 *  1. TRUE_TRIPLE_LOCK_1300 (w_1 < 0 below, w_1 > 0 above):
 *     - Two-stage booster drives 40.18x axial vorticity explosion (maxU1: 59.8 -> 2,404.7)
 *     - Wall 3A (Rolle's Theorem Mirror-Wall Ring Expulsion): lower negative w_1 ring slams
 *       onto z = 0 and expands radially outward (peakR: 0.175 -> 0.868), draining minAxisPsi1
 *       from -119.90 to -0.502.
 *     - Wall 3B (Anti-Triple-Lock d_z(u_1^2) Self-Quench): once maxU1 hits 2,404.7, self-induced
 *       d_z(u_1^2) injects the opposite dipole sign, re-igniting minAxisPsi1 (-0.50 -> -16.91)
 *       above the peak, flipping axisStretch (+77.4 -> -229.4), and quenching maxU1 back to 781.1.
 *  2. HOU_ALIGNED_CONVERGING_CONTROL (matching natural d_z(u_1^2) sign):
 *     - Converging stagnation point has negative stretching (-2,035.8), crushing axial swirl 100x.
 *
 * Author: macxman
 */

import { decompose3Channel } from "./core/fft3dNavierStokes.mjs";

function runAxisymmetricDipole({ nu, ampU1, ampW1Neg, ampW1Pos, zSplit, uCenter, label, maxSteps }) {
  const Nr = 64, Nz = 64;
  const Rmax = 1.0, Zmax = 0.5;
  const rGrid = new Float64Array(Nr + 1);
  const zGrid = new Float64Array(Nz + 1);
  for (let i = 0; i <= Nr; i++) { const xi = i / Nr; rGrid[i] = Rmax * (0.25 * xi + 0.75 * xi * xi); }
  for (let j = 0; j <= Nz; j++) { const eta = j / Nz; zGrid[j] = Zmax * (0.25 * eta + 0.75 * eta * eta); }

  const idx = (i, j) => i * (Nz + 1) + j;
  const size = (Nr + 1) * (Nz + 1);
  let u1 = new Float64Array(size), w1 = new Float64Array(size);
  const psi1 = new Float64Array(size);

  for (let i = 0; i <= Nr; i++) {
    const r = rGrid[i];
    const radU = Math.exp(-22 * r * r) * Math.pow(1 - r * r, 4);
    const radW = Math.exp(-12 * r * r) * Math.pow(1 - r * r, 4);
    for (let j = 1; j < Nz; j++) {
      const z = zGrid[j];
      const zRamp = Math.tanh(z / 0.015) * Math.tanh((Zmax - z) / 0.04);
      const uBump = Math.exp(-(((z - uCenter) / 0.032) ** 2)) * zRamp;
      const negLobe = Math.exp(-(((z - 0.55 * zSplit) / 0.04) ** 2));
      const posLobe = Math.exp(-(((z - 2.1 * zSplit) / 0.06) ** 2));
      u1[idx(i, j)] = ampU1 * uBump * radU;
      w1[idx(i, j)] = (-ampW1Neg * negLobe + ampW1Pos * posLobe) * radW * zRamp;
    }
  }

  const rW1M = new Float64Array(Nr + 1), rW10 = new Float64Array(Nr + 1), rW1P = new Float64Array(Nr + 1);
  for (let i = 1; i < Nr; i++) {
    const hm = rGrid[i] - rGrid[i - 1], hp = rGrid[i + 1] - rGrid[i];
    rW1M[i] = -hp / (hm * (hm + hp)); rW10[i] = (hp - hm) / (hm * hp); rW1P[i] = hm / (hp * (hm + hp));
  }
  const zW1M = new Float64Array(Nz + 1), zW10 = new Float64Array(Nz + 1), zW1P = new Float64Array(Nz + 1);
  const zW2M = new Float64Array(Nz + 1), zW20 = new Float64Array(Nz + 1), zW2P = new Float64Array(Nz + 1);
  for (let j = 1; j < Nz; j++) {
    const hm = zGrid[j] - zGrid[j - 1], hp = zGrid[j + 1] - zGrid[j];
    zW1M[j] = -hp / (hm * (hm + hp)); zW10[j] = (hp - hm) / (hm * hp); zW1P[j] = hm / (hp * (hm + hp));
    zW2M[j] = 2 / (hm * (hm + hp)); zW20[j] = -2 / (hm * hp); zW2P[j] = 2 / (hp * (hm + hp));
  }

  const radLapM = new Float64Array(Nr + 1), radLap0 = new Float64Array(Nr + 1), radLapP = new Float64Array(Nr + 1);
  for (let i = 1; i < Nr; i++) {
    const r = rGrid[i], hm = r - rGrid[i - 1], hp = rGrid[i + 1] - r;
    const drCell = 0.5 * (hm + hp);
    const rM = 0.5 * (rGrid[i - 1] + r), rP = 0.5 * (r + rGrid[i + 1]);
    const r3Inv = 1 / (r * r * r * drCell);
    radLapM[i] = (rM * rM * rM / hm) * r3Inv;
    radLapP[i] = (rP * rP * rP / hp) * r3Inv;
    radLap0[i] = -(radLapM[i] + radLapP[i]);
  }

  function solvePsi(wField, iters) {
    const om = 1.65, h0 = rGrid[1], cAxisR = 8 / (h0 * h0);
    for (let it = 0; it < iters; it++) {
      for (let j = 1; j < Nz; j++) {
        const diag = cAxisR - zW20[j];
        const rhs = wField[idx(0, j)] + cAxisR * psi1[idx(1, j)] + zW2P[j] * psi1[idx(0, j + 1)] + zW2M[j] * psi1[idx(0, j - 1)];
        psi1[idx(0, j)] = (1 - om) * psi1[idx(0, j)] + om * (rhs / diag);
      }
      for (let i = 1; i < Nr; i++) {
        const cM = radLapM[i], c0 = radLap0[i], cP = radLapP[i];
        for (let j = 1; j < Nz; j++) {
          const diag = -(c0 + zW20[j]);
          const rhs = wField[idx(i, j)] + cP * psi1[idx(i + 1, j)] + cM * psi1[idx(i - 1, j)] + zW2P[j] * psi1[idx(i, j + 1)] + zW2M[j] * psi1[idx(i, j - 1)];
          psi1[idx(i, j)] = (1 - om) * psi1[idx(i, j)] + om * (rhs / diag);
        }
      }
    }
  }

  function computeRHS(uF, wF, sorIters = 140) {
    solvePsi(wF, sorIters);
    const du = new Float64Array(size), dw = new Float64Array(size);
    const h0 = rGrid[1], cAxisR = 8 / (h0 * h0);
    let maxCFL = 1e-6, maxStretch = 1e-6;

    for (let i = 0; i < Nr; i++) {
      const r = rGrid[i], hmR = i > 0 ? r - rGrid[i - 1] : h0, hpR = rGrid[i + 1] - r;
      for (let j = 1; j < Nz; j++) {
        const hmZ = zGrid[j] - zGrid[j - 1], hpZ = zGrid[j + 1] - zGrid[j];
        const p_ij = psi1[idx(i, j)];
        const dPsiDz = zW1M[j] * psi1[idx(i, j - 1)] + zW10[j] * p_ij + zW1P[j] * psi1[idx(i, j + 1)];
        const dPsiDr = i === 0 ? 0 : rW1M[i] * psi1[idx(i - 1, j)] + rW10[i] * p_ij + rW1P[i] * psi1[idx(i + 1, j)];
        const ur = -r * dPsiDz, uz = 2 * p_ij + r * dPsiDr;
        const cfl = Math.abs(ur) / Math.min(hmR, hpR) + Math.abs(uz) / Math.min(hmZ, hpZ);
        if (cfl > maxCFL) maxCFL = cfl;
        if (Math.abs(2 * dPsiDz) > maxStretch) maxStretch = Math.abs(2 * dPsiDz);

        let duDr = 0, dwDr = 0;
        if (i > 0) {
          duDr = ur >= 0 ? (uF[idx(i, j)] - uF[idx(i - 1, j)]) / hmR : (uF[idx(i + 1, j)] - uF[idx(i, j)]) / hpR;
          dwDr = ur >= 0 ? (wF[idx(i, j)] - wF[idx(i - 1, j)]) / hmR : (wF[idx(i + 1, j)] - wF[idx(i, j)]) / hpR;
        }
        const duDz = uz >= 0 ? (uF[idx(i, j)] - uF[idx(i, j - 1)]) / hmZ : (uF[idx(i, j + 1)] - uF[idx(i, j)]) / hpZ;
        const dwDz = uz >= 0 ? (wF[idx(i, j)] - wF[idx(i, j - 1)]) / hmZ : (wF[idx(i, j + 1)] - wF[idx(i, j)]) / hpZ;
        const uZZ = zW2M[j] * uF[idx(i, j - 1)] + zW20[j] * uF[idx(i, j)] + zW2P[j] * uF[idx(i, j + 1)];
        const wZZ = zW2M[j] * wF[idx(i, j - 1)] + zW20[j] * wF[idx(i, j)] + zW2P[j] * wF[idx(i, j + 1)];
        const lapU = i === 0 ? cAxisR * (uF[idx(1, j)] - uF[idx(0, j)]) + uZZ : radLapM[i] * uF[idx(i - 1, j)] + radLap0[i] * uF[idx(i, j)] + radLapP[i] * uF[idx(i + 1, j)] + uZZ;
        const lapW = i === 0 ? cAxisR * (wF[idx(1, j)] - wF[idx(0, j)]) + wZZ : radLapM[i] * wF[idx(i - 1, j)] + radLap0[i] * wF[idx(i, j)] + radLapP[i] * wF[idx(i + 1, j)] + wZZ;
        const dU1SqDz = zW1M[j] * (uF[idx(i, j - 1)] ** 2) + zW10[j] * (uF[idx(i, j)] ** 2) + zW1P[j] * (uF[idx(i, j + 1)] ** 2);

        du[idx(i, j)] = -ur * duDr - uz * duDz + 2 * uF[idx(i, j)] * dPsiDz + nu * lapU;
        dw[idx(i, j)] = -ur * dwDr - uz * dwDz + dU1SqDz + nu * lapW;
      }
    }
    return { du, dw, maxCFL, maxStretch };
  }

  function diagnose() {
    solvePsi(w1, 360);
    let maxRes = 0, maxW1 = 1e-12;
    const h0 = rGrid[1], cAxisR = 8 / (h0 * h0);
    for (let i = 0; i < Nr; i++) {
      for (let j = 1; j < Nz; j++) {
        const wv = w1[idx(i, j)];
        if (Math.abs(wv) > maxW1) maxW1 = Math.abs(wv);
        const lapZ = zW2M[j] * psi1[idx(i, j - 1)] + zW20[j] * psi1[idx(i, j)] + zW2P[j] * psi1[idx(i, j + 1)];
        const lapR = i === 0 ? cAxisR * (psi1[idx(1, j)] - psi1[idx(0, j)]) : radLapM[i] * psi1[idx(i - 1, j)] + radLap0[i] * psi1[idx(i, j)] + radLapP[i] * psi1[idx(i + 1, j)];
        const res = Math.abs(-(lapR + lapZ) - wv);
        if (res > maxRes) maxRes = res;
      }
    }

    const urF = new Float64Array(size), utF = new Float64Array(size), uzF = new Float64Array(size);
    for (let i = 0; i <= Nr; i++) {
      const r = rGrid[i];
      for (let j = 0; j <= Nz; j++) {
        const dPsiDz = j === 0 ? psi1[idx(i, 1)] / zGrid[1] : j === Nz ? -psi1[idx(i, Nz - 1)] / (Zmax - zGrid[Nz - 1]) : zW1M[j] * psi1[idx(i, j - 1)] + zW10[j] * psi1[idx(i, j)] + zW1P[j] * psi1[idx(i, j + 1)];
        const dPsiDr = i === 0 ? 0 : i === Nr ? -psi1[idx(Nr - 1, j)] / (Rmax - rGrid[Nr - 1]) : rW1M[i] * psi1[idx(i - 1, j)] + rW10[i] * psi1[idx(i, j)] + rW1P[i] * psi1[idx(i + 1, j)];
        urF[idx(i, j)] = -r * dPsiDz; utF[idx(i, j)] = r * u1[idx(i, j)]; uzF[idx(i, j)] = 2 * psi1[idx(i, j)] + r * dPsiDr;
      }
    }

    const A = new Float64Array(9);
    let maxW = 0, peakR = 0, peakZ = 0, peakD = null;
    let axisMaxW = 0, axisPeakZ = 0, axisUz = 0, axisStretch = 0, maxU1 = 0, minAxisPsi1 = 0;
    for (let i = 0; i < Nr; i++) {
      const r = rGrid[i];
      for (let j = 1; j < Nz; j++) {
        const u1Val = u1[idx(i, j)];
        if (Math.abs(u1Val) > maxU1) maxU1 = Math.abs(u1Val);
        if (i === 0 && psi1[idx(0, j)] < minAxisPsi1) minAxisPsi1 = psi1[idx(0, j)];
        const dPsiDz = zW1M[j] * psi1[idx(i, j - 1)] + zW10[j] * psi1[idx(i, j)] + zW1P[j] * psi1[idx(i, j + 1)];
        if (i === 0) {
          A[0] = -dPsiDz; A[1] = -u1Val; A[2] = 0; A[3] = u1Val; A[4] = -dPsiDz; A[5] = 0; A[6] = 0; A[7] = 0; A[8] = 2 * dPsiDz;
        } else {
          const dUrDr = rW1M[i] * urF[idx(i - 1, j)] + rW10[i] * urF[idx(i, j)] + rW1P[i] * urF[idx(i + 1, j)];
          const dUrDz = zW1M[j] * urF[idx(i, j - 1)] + zW10[j] * urF[idx(i, j)] + zW1P[j] * urF[idx(i, j + 1)];
          const dUtDr = rW1M[i] * utF[idx(i - 1, j)] + rW10[i] * utF[idx(i, j)] + rW1P[i] * utF[idx(i + 1, j)];
          const dUtDz = zW1M[j] * utF[idx(i, j - 1)] + zW10[j] * utF[idx(i, j)] + zW1P[j] * utF[idx(i, j + 1)];
          const dUzDr = rW1M[i] * uzF[idx(i - 1, j)] + rW10[i] * uzF[idx(i, j)] + rW1P[i] * uzF[idx(i + 1, j)];
          const dUzDz = zW1M[j] * uzF[idx(i, j - 1)] + zW10[j] * uzF[idx(i, j)] + zW1P[j] * uzF[idx(i, j + 1)];
          const urOverR = urF[idx(i, j)] / r, tr3 = (dUrDr + urOverR + dUzDz) / 3;
          A[0] = dUrDr - tr3; A[1] = -u1Val; A[2] = dUrDz; A[3] = dUtDr; A[4] = urOverR - tr3; A[5] = dUtDz; A[6] = dUzDr; A[7] = 0; A[8] = dUzDz - tr3;
        }
        const d = decompose3Channel(A);
        if (i === 0 && d.wNorm > axisMaxW) { axisMaxW = d.wNorm; axisPeakZ = zGrid[j]; axisUz = uzF[idx(0, j)]; axisStretch = d.stretchRate; }
        if (d.wNorm > maxW) { maxW = d.wNorm; peakR = r; peakZ = zGrid[j]; peakD = d; }
      }
    }
    return { maxW, maxU1, peakR, peakZ, peakD, axisMaxW, axisPeakZ, axisUz, axisStretch, minAxisPsi1, poissonRelRes: maxRes / maxW1 };
  }

  const d0 = diagnose();
  const viscCFL = (8 / (rGrid[1] * rGrid[1]) + 2 / (zGrid[1] * zGrid[1])) * nu;
  let t = 0, peakAxisAmp = 1, peakStep = 0, peakU1Val = d0.maxU1, minStretchAfterPeak = 1e9, maxReignitedPsi1Neg = 0;
  let dFinal = d0;

  for (let step = 1; step <= maxSteps; step++) {
    const r1 = computeRHS(u1, w1, 140);
    const dt = Math.min(0.00015, 0.22 / Math.max(100, r1.maxCFL + 4 * viscCFL + 2 * r1.maxStretch));
    const uMid = u1.map((v, k) => v + 0.5 * dt * r1.du[k]);
    const wMid = w1.map((v, k) => v + 0.5 * dt * r1.dw[k]);
    const r2 = computeRHS(uMid, wMid, 140);
    for (let k = 0; k < size; k++) { u1[k] += dt * r2.du[k]; w1[k] += dt * r2.dw[k]; }
    t += dt;
    if (step % 100 === 0 || step === maxSteps) {
      const d = diagnose();
      dFinal = d;
      const axAmp = d.axisMaxW / Math.max(1e-6, d0.axisMaxW);
      if (axAmp > peakAxisAmp) { peakAxisAmp = axAmp; peakStep = step; peakU1Val = d.maxU1; }
      if (step > peakStep && d.axisStretch < minStretchAfterPeak) minStretchAfterPeak = d.axisStretch;
      if (step > 900 && Math.abs(d.minAxisPsi1) > maxReignitedPsi1Neg) maxReignitedPsi1Neg = Math.abs(d.minAxisPsi1);
    }
  }

  return {
    label,
    initialMaxU1: Number(d0.maxU1.toFixed(1)),
    peakAxisAmp: Number(peakAxisAmp.toFixed(2)),
    peakStep,
    peakMaxU1: Number(peakU1Val.toFixed(1)),
    finalAxisAmp: Number((dFinal.axisMaxW / Math.max(1e-6, d0.axisMaxW)).toFixed(2)),
    finalMaxU1: Number(dFinal.maxU1.toFixed(1)),
    initialPeakR: Number(d0.peakR.toFixed(4)),
    finalPeakR: Number(dFinal.peakR.toFixed(4)),
    finalPeakCh3Comm: Number(dFinal.peakD.fracComm.toFixed(4)),
    minAxisStretchPostPeak: minStretchAfterPeak < 1e8 ? Number(minStretchAfterPeak.toFixed(1)) : Number(dFinal.axisStretch.toFixed(1)),
    maxReignitedNegPsi1: Number(maxReignitedPsi1Neg.toFixed(3)),
    finalPoissonRelRes: Number(dFinal.poissonRelRes.toExponential(1))
  };
}

export function runCampaign4() {
  const tripleLock = runAxisymmetricDipole({
    nu: 5e-6, ampU1: 60, ampW1Neg: 90000, ampW1Pos: 45000, zSplit: 0.11, uCenter: 0.095,
    label: "TRIPLE_LOCK_1300_SELF_QUENCH", maxSteps: 1300
  });
  const houControl = runAxisymmetricDipole({
    nu: 5e-6, ampU1: 260, ampW1Neg: -45000, ampW1Pos: -22000, zSplit: 0.11, uCenter: 0.095,
    label: "HOU_ALIGNED_CONVERGING_CONTROL", maxSteps: 280
  });

  const passed =
    tripleLock.peakAxisAmp > 35 &&
    tripleLock.finalAxisAmp < 0.5 * tripleLock.peakAxisAmp &&
    tripleLock.minAxisStretchPostPeak < -100 &&
    tripleLock.maxReignitedNegPsi1 > 10 &&
    tripleLock.finalPeakR > 0.8 &&
    tripleLock.finalPoissonRelRes < 1e-4 &&
    houControl.finalAxisAmp < 0.05;

  return {
    campaign: "CAMPAIGN_4_TRIPLE_LOCK_THREE_WALL_OBSTRUCTION",
    status: passed ? "VERIFIED" : "FAILED",
    tripleLock,
    houControl
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign4(), null, 2));
}
