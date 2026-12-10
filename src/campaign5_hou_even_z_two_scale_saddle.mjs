/**
 * CAMPAIGN 5: HOU (2022) EVEN-IN-Z TWO-SCALE HYPERBOLIC SADDLE & COMMUTATOR SHIELD SELF-HEALING
 * ==============================================================================================
 * Tests the sole remaining axisymmetric singularity window (even-in-z u_1 peaked at z = 0,
 * odd-in-z w_1 and psi_1) on a stretched 64x64 conservative M-matrix grid:
 *
 *  1. HOU_EVEN_Z_PURE_SELF_DRIVEN_RING (single-scale off-axis swirl):
 *     - Self-induced d_z(u_1^2) < 0 drives radial outward expansion (r: 0.134 -> 0.371),
 *       negative axial stretching, 25x decay (u1Amp -> 0.04), and peakCh3 -> 0.9782.
 *  2. HOU_TWO_SCALE_INNER_RING_OUTER_COLLAR (inner swirl ring + outer positive w_1 collar):
 *     - Pinches 6.4x radially inward (u1PeakR: 0.0769 -> 0.0168, peakR -> 0.0120),
 *       amplifies u_1 by 16.91x, and momentarily breaches Wall 1 (peakCh3 drops to 0.5661).
 *     - Immediately afterward, steepening radial shear inside the collapsing ring self-heals
 *       the [S, Omega] commutator shield (peakCh3 rebounds 0.5661 -> 0.9410, peakCh1 -> 0.0183)
 *       while upward axial advection lifts the core off z = 0 (u1PeakZ: 0 -> 0.24).
 *
 * Author: macxman
 */

import { decompose3Channel } from "./core/fft3dNavierStokes.mjs";

function runHouSaddle({ nu, ampU1, r0, rWidth, zWidth, ampOuterW1, label, maxSteps = 520 }) {
  const Nr = 64, Nz = 64, Rmax = 1.0, Zmax = 0.5;
  const rGrid = new Float64Array(Nr + 1), zGrid = new Float64Array(Nz + 1);
  for (let i = 0; i <= Nr; i++) { const xi = i / Nr; rGrid[i] = Rmax * (0.22 * xi + 0.78 * xi * xi); }
  for (let j = 0; j <= Nz; j++) { const eta = j / Nz; zGrid[j] = Zmax * (0.22 * eta + 0.78 * eta * eta); }

  const idx = (i, j) => i * (Nz + 1) + j;
  const size = (Nr + 1) * (Nz + 1);
  let u1 = new Float64Array(size), w1 = new Float64Array(size);
  const psi1 = new Float64Array(size);

  for (let i = 0; i <= Nr; i++) {
    const r = rGrid[i], rEnv = Math.pow(1 - r * r, 4);
    const radProfile = (Math.exp(-(((r - r0) / rWidth) ** 2)) + Math.exp(-(((r + r0) / rWidth) ** 2))) * rEnv;
    for (let j = 0; j < Nz; j++) {
      const z = zGrid[j];
      const zDecay = Math.exp(-((z / zWidth) ** 2)) * Math.pow(Math.cos(0.5 * Math.PI * z / Zmax), 2);
      u1[idx(i, j)] = ampU1 * radProfile * zDecay;
      if (j > 0 && ampOuterW1 !== 0) {
        const wRad = Math.exp(-(((r - Math.max(0.14, 2.0 * r0)) / 0.08) ** 2)) * rEnv;
        const wZ = Math.sin(Math.PI * z / Zmax) * Math.exp(-(((z - 0.12) / 0.07) ** 2));
        w1[idx(i, j)] = ampOuterW1 * wRad * wZ;
      }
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
    const r = rGrid[i], hm = r - rGrid[i - 1], hp = rGrid[i + 1] - r, drCell = 0.5 * (hm + hp);
    const rM = 0.5 * (rGrid[i - 1] + r), rP = 0.5 * (r + rGrid[i + 1]), r3Inv = 1 / (r * r * r * drCell);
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
    const h0 = rGrid[1], cAxisR = 8 / (h0 * h0), hz0 = zGrid[1], cZ0 = 2 / (hz0 * hz0);
    let maxCFL = 1e-6, maxStretch = 1e-6;

    for (let i = 0; i < Nr; i++) {
      const r = rGrid[i], hmR = i > 0 ? r - rGrid[i - 1] : h0, hpR = rGrid[i + 1] - r;
      {
        const dPsiDz0 = psi1[idx(i, 1)] / hz0, ur0 = -r * dPsiDz0;
        const cfl0 = Math.abs(ur0) / Math.min(hmR, hpR);
        if (cfl0 > maxCFL) maxCFL = cfl0;
        if (Math.abs(2 * dPsiDz0) > maxStretch) maxStretch = Math.abs(2 * dPsiDz0);
        const duDr0 = i > 0 ? (ur0 >= 0 ? (uF[idx(i, 0)] - uF[idx(i - 1, 0)]) / hmR : (uF[idx(i + 1, 0)] - uF[idx(i, 0)]) / hpR) : 0;
        const uZZ0 = cZ0 * (uF[idx(i, 1)] - uF[idx(i, 0)]);
        const lapU0 = i === 0 ? cAxisR * (uF[idx(1, 0)] - uF[idx(0, 0)]) + uZZ0 : radLapM[i] * uF[idx(i - 1, 0)] + radLap0[i] * uF[idx(i, 0)] + radLapP[i] * uF[idx(i + 1, 0)] + uZZ0;
        du[idx(i, 0)] = -ur0 * duDr0 + 2 * uF[idx(i, 0)] * dPsiDz0 + nu * lapU0;
        dw[idx(i, 0)] = 0;
      }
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
    let maxW = 0, maxWComm = 0, peakR = 0, peakZ = 0, peakD = null, maxU1 = 0, u1PeakR = 0, u1PeakZ = 0;
    for (let i = 0; i < Nr; i++) {
      const r = rGrid[i];
      for (let j = 0; j < Nz; j++) {
        const u1Val = u1[idx(i, j)];
        if (Math.abs(u1Val) > maxU1) { maxU1 = Math.abs(u1Val); u1PeakR = r; u1PeakZ = zGrid[j]; }
        const dPsiDz = j === 0 ? psi1[idx(i, 1)] / zGrid[1] : zW1M[j] * psi1[idx(i, j - 1)] + zW10[j] * psi1[idx(i, j)] + zW1P[j] * psi1[idx(i, j + 1)];
        if (i === 0) {
          A[0] = -dPsiDz; A[1] = -u1Val; A[2] = 0; A[3] = u1Val; A[4] = -dPsiDz; A[5] = 0; A[6] = 0; A[7] = 0; A[8] = 2 * dPsiDz;
        } else {
          const dUrDr = rW1M[i] * urF[idx(i - 1, j)] + rW10[i] * urF[idx(i, j)] + rW1P[i] * urF[idx(i + 1, j)];
          const dUtDr = rW1M[i] * utF[idx(i - 1, j)] + rW10[i] * utF[idx(i, j)] + rW1P[i] * utF[idx(i + 1, j)];
          const dUzDr = rW1M[i] * uzF[idx(i - 1, j)] + rW10[i] * uzF[idx(i, j)] + rW1P[i] * uzF[idx(i + 1, j)];
          const dUrDz = j === 0 ? 0 : zW1M[j] * urF[idx(i, j - 1)] + zW10[j] * urF[idx(i, j)] + zW1P[j] * urF[idx(i, j + 1)];
          const dUtDz = j === 0 ? 0 : zW1M[j] * utF[idx(i, j - 1)] + zW10[j] * utF[idx(i, j)] + zW1P[j] * utF[idx(i, j + 1)];
          const dUzDz = j === 0 ? uzF[idx(i, 1)] / zGrid[1] : zW1M[j] * uzF[idx(i, j - 1)] + zW10[j] * uzF[idx(i, j)] + zW1P[j] * uzF[idx(i, j + 1)];
          const urOverR = urF[idx(i, j)] / r, tr3 = (dUrDr + urOverR + dUzDz) / 3;
          A[0] = dUrDr - tr3; A[1] = -u1Val; A[2] = dUrDz; A[3] = dUtDr; A[4] = urOverR - tr3; A[5] = dUtDz; A[6] = dUzDr; A[7] = 0; A[8] = dUzDz - tr3;
        }
        const d = decompose3Channel(A);
        const wComm = d.wNorm * Math.sqrt(Math.max(0, 1 - d.fracComm));
        if (wComm > maxWComm) maxWComm = wComm;
        if (d.wNorm > maxW) { maxW = d.wNorm; peakR = r; peakZ = zGrid[j]; peakD = d; }
      }
    }
    return { maxW, maxWComm, peakR, peakZ, peakD, maxU1, u1PeakR, u1PeakZ };
  }

  const d0 = diagnose();
  const viscCFL = (8 / (rGrid[1] * rGrid[1]) + 2 / (zGrid[1] * zGrid[1])) * nu;
  const ch3History = [];
  let peakU1Amp = 1, peakWAmp = 1, dFinal = d0;

  for (let step = 1; step <= maxSteps; step++) {
    const r1 = computeRHS(u1, w1, 140);
    const dt = Math.min(0.00018, 0.22 / Math.max(80, r1.maxCFL + 4 * viscCFL + 2 * r1.maxStretch));
    const uMid = u1.map((v, k) => v + 0.5 * dt * r1.du[k]);
    const wMid = w1.map((v, k) => v + 0.5 * dt * r1.dw[k]);
    const r2 = computeRHS(uMid, wMid, 140);
    for (let k = 0; k < size; k++) { u1[k] += dt * r2.du[k]; w1[k] += dt * r2.dw[k]; }
    if (step % 65 === 0 || step === maxSteps) {
      const d = diagnose();
      dFinal = d;
      const u1Amp = d.maxU1 / d0.maxU1;
      const wAmp = d.maxW / d0.maxW;
      if (u1Amp > peakU1Amp) peakU1Amp = u1Amp;
      if (wAmp > peakWAmp) peakWAmp = wAmp;
      ch3History.push({ step, ch3: d.peakD.fracComm });
    }
  }

  let minIdx = 0;
  for (let k = 1; k < ch3History.length; k++) {
    if (ch3History[k].ch3 < ch3History[minIdx].ch3) minIdx = k;
  }
  const minCh3Observed = ch3History[minIdx].ch3;
  let maxCh3Rebound = minCh3Observed;
  for (let k = minIdx + 1; k < ch3History.length; k++) {
    if (ch3History[k].ch3 > maxCh3Rebound) maxCh3Rebound = ch3History[k].ch3;
  }

  return {
    label,
    initialU1PeakR: Number(d0.u1PeakR.toFixed(4)),
    finalU1PeakR: Number(dFinal.u1PeakR.toFixed(4)),
    finalU1PeakZ: Number(dFinal.u1PeakZ.toFixed(4)),
    finalPeakR: Number(dFinal.peakR.toFixed(4)),
    peakU1Amp: Number(peakU1Amp.toFixed(2)),
    finalU1Amp: Number((dFinal.maxU1 / d0.maxU1).toFixed(2)),
    peakWAmp: Number(peakWAmp.toFixed(2)),
    minPeakCh3Breach: Number(minCh3Observed.toFixed(4)),
    maxPeakCh3SelfHealRebound: Number(maxCh3Rebound.toFixed(4)),
    finalPeakCh1Stretch: Number(dFinal.peakD.fracStretch.toFixed(4)),
    finalPeakCh3Comm: Number(dFinal.peakD.fracComm.toFixed(4)),
    finalBKMCommRatio: Number((dFinal.maxWComm / Math.max(1e-9, dFinal.maxW)).toFixed(4))
  };
}

export function runCampaign5() {
  const singleScale = runHouSaddle({
    nu: 5e-6, ampU1: 280, r0: 0.14, rWidth: 0.055, zWidth: 0.08, ampOuterW1: 0,
    label: "HOU_EVEN_Z_PURE_SELF_DRIVEN_RING"
  });
  const twoScale = runHouSaddle({
    nu: 5e-6, ampU1: 180, r0: 0.08, rWidth: 0.04, zWidth: 0.07, ampOuterW1: 35000,
    label: "HOU_TWO_SCALE_INNER_RING_OUTER_COLLAR"
  });

  const passed =
    singleScale.finalU1Amp < 0.1 &&
    singleScale.finalU1PeakR > 0.3 &&
    singleScale.finalPeakCh3Comm > 0.95 &&
    twoScale.peakU1Amp > 15 &&
    twoScale.finalPeakR < 0.02 &&
    twoScale.minPeakCh3Breach < 0.65 &&
    twoScale.maxPeakCh3SelfHealRebound > 0.90 &&
    twoScale.finalPeakCh1Stretch < 0.05;

  return {
    campaign: "CAMPAIGN_5_HOU_EVEN_Z_TWO_SCALE_SADDLE",
    status: passed ? "VERIFIED" : "FAILED",
    singleScale,
    twoScale
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign5(), null, 2));
}
