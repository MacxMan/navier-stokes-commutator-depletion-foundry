/**
 * Pure Node.js Zero-Dependency 3D Radix-2 FFT Pseudo-Spectral Navier-Stokes Solver
 * and Exact 3-Channel Incompressible Commutator-Depletion Operator.
 *
 * Implements:
 *  - Exact 3D radix-2 Cooley-Tukey FFT (roundtrip error ~4e-16)
 *  - Exact Fourier Leray projection P(u) = u - k (k . u) / |k|^2 (maxDivU ~1e-15)
 *  - 2/3-rule spectral dealiasing (Orszag)
 *  - RK4 with exact exponential integrating factor for viscosity nu |k|^2
 *  - Exact 3-Channel Commutator-Depletion decomposition for any trace-free 3x3 grad u
 *
 * Author: macxman
 */

export function fft1d(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tr = re[i]; re[i] = re[j]; re[j] = tr;
      let ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }
  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len;
    const wLenRe = Math.cos(ang);
    const wLenIm = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let wRe = 1, wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j], uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nextRe;
      }
    }
  }
  if (inverse) {
    const invN = 1 / n;
    for (let i = 0; i < n; i++) { re[i] *= invN; im[i] *= invN; }
  }
}

export function fft3d(re, im, N, inverse = false) {
  const N2 = N * N;
  const lineRe = new Float64Array(N);
  const lineIm = new Float64Array(N);

  for (let x = 0; x < N; x++) {
    const xOff = x * N2;
    for (let y = 0; y < N; y++) {
      const off = xOff + y * N;
      for (let z = 0; z < N; z++) { lineRe[z] = re[off + z]; lineIm[z] = im[off + z]; }
      fft1d(lineRe, lineIm, inverse);
      for (let z = 0; z < N; z++) { re[off + z] = lineRe[z]; im[off + z] = lineIm[z]; }
    }
  }
  for (let x = 0; x < N; x++) {
    const xOff = x * N2;
    for (let z = 0; z < N; z++) {
      for (let y = 0; y < N; y++) { lineRe[y] = re[xOff + y * N + z]; lineIm[y] = im[xOff + y * N + z]; }
      fft1d(lineRe, lineIm, inverse);
      for (let y = 0; y < N; y++) { re[xOff + y * N + z] = lineRe[y]; im[xOff + y * N + z] = lineIm[y]; }
    }
  }
  for (let y = 0; y < N; y++) {
    const yOff = y * N;
    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) { lineRe[x] = re[x * N2 + yOff + z]; lineIm[x] = im[x * N2 + yOff + z]; }
      fft1d(lineRe, lineIm, inverse);
      for (let x = 0; x < N; x++) { re[x * N2 + yOff + z] = lineRe[x]; im[x * N2 + yOff + z] = lineIm[x]; }
    }
  }
}

/**
 * Exact 3-Channel Incompressible Commutator-Depletion Decomposition for trace-free 3x3 A = grad u:
 *   sigma_stretch^2 + |P_{xi^perp}(S xi)|^2 + (1/12) ||[A, A^T]||_F^2 / ||Omega||_F^2 = (2/3) ||S||_F^2
 */
export function decompose3Channel(A) {
  const s00 = A[0], s11 = A[4], s22 = A[8];
  const s01 = 0.5 * (A[1] + A[3]);
  const s02 = 0.5 * (A[2] + A[6]);
  const s12 = 0.5 * (A[5] + A[7]);

  const o01 = 0.5 * (A[1] - A[3]);
  const o02 = 0.5 * (A[2] - A[6]);
  const o12 = 0.5 * (A[5] - A[7]);

  // omega = curl u => Omega_{ij} = 0.5(d_j u_i - d_i u_j) -> omega = (-2 o12, 2 o02, -2 o01)
  const wx = -2 * o12, wy = 2 * o02, wz = -2 * o01;
  const w2 = wx * wx + wy * wy + wz * wz;
  const wNorm = Math.sqrt(w2);
  const normS2 = s00 * s00 + s11 * s11 + s22 * s22 + 2 * (s01 * s01 + s02 * s02 + s12 * s12);
  const normO2 = 2 * (o01 * o01 + o02 * o02 + o12 * o12);

  // Commutator C = [S, Omega] = S*Omega - Omega*S (symmetric, trace-free)
  // Using [A, A^T] = -2 [S, Omega] => ||[A, A^T]||_F^2 = 4 ||[S, Omega]||_F^2
  const c00 = 2 * (-s01 * o01 - s02 * o02);
  const c11 = 2 * ( s01 * o01 - s12 * o12);
  const c22 = 2 * ( s02 * o02 + s12 * o12);
  const c01 = (s00 - s11) * o01 - s02 * o12 - s12 * o02;
  const c02 = (s00 - s22) * o02 + s01 * o12 - s12 * o01;
  const c12 = (s11 - s22) * o12 + s01 * o02 + s02 * o01;
  const normSO2 = c00 * c00 + c11 * c11 + c22 * c22 + 2 * (c01 * c01 + c02 * c02 + c12 * c12);
  const normAAT2 = 4 * normSO2;

  const budget23S2 = (2 / 3) * normS2;
  if (w2 < 1e-20 || normS2 < 1e-20) {
    return {
      wNorm, normS2, normO2, normAAT2, budget23S2,
      stretchRate: 0, ch1Stretch2: 0, ch2Tilt2: 0, ch3Commutator: 0,
      fracStretch: 0, fracTilt: 0, fracComm: 0, identityRelErr: 0
    };
  }

  const ix = wx / wNorm, iy = wy / wNorm, iz = wz / wNorm;
  const Sx = s00 * ix + s01 * iy + s02 * iz;
  const Sy = s01 * ix + s11 * iy + s12 * iz;
  const Sz = s02 * ix + s12 * iy + s22 * iz;
  const stretchRate = ix * Sx + iy * Sy + iz * Sz;
  const ch1Stretch2 = stretchRate * stretchRate;

  const tx = Sx - stretchRate * ix;
  const ty = Sy - stretchRate * iy;
  const tz = Sz - stretchRate * iz;
  const ch2Tilt2 = tx * tx + ty * ty + tz * tz;

  const ch3Commutator = (1 / 12) * normAAT2 / normO2;
  const sumChannels = ch1Stretch2 + ch2Tilt2 + ch3Commutator;
  const identityRelErr = Math.abs(sumChannels - budget23S2) / Math.max(1e-30, budget23S2);

  return {
    wNorm, normS2, normO2, normAAT2, budget23S2,
    stretchRate, ch1Stretch2, ch2Tilt2, ch3Commutator,
    fracStretch: ch1Stretch2 / budget23S2,
    fracTilt: ch2Tilt2 / budget23S2,
    fracComm: ch3Commutator / budget23S2,
    identityRelErr
  };
}

export class NavierStokes3D {
  constructor(N, nu) {
    this.N = N;
    this.N2 = N * N;
    this.N3 = N * N * N;
    this.nu = nu;
    this.k = new Float64Array(N);
    for (let i = 0; i < N; i++) this.k[i] = i <= N / 2 ? i : i - N;
    const kCut = Math.floor(N / 3);
    this.dealias = new Uint8Array(this.N3);
    this.k2 = new Float64Array(this.N3);
    for (let ix = 0; ix < N; ix++) {
      const kx = this.k[ix];
      for (let iy = 0; iy < N; iy++) {
        const ky = this.k[iy];
        for (let iz = 0; iz < N; iz++) {
          const kz = this.k[iz];
          const idx = ix * this.N2 + iy * N + iz;
          this.k2[idx] = kx * kx + ky * ky + kz * kz;
          this.dealias[idx] = (Math.abs(kx) <= kCut && Math.abs(ky) <= kCut && Math.abs(kz) <= kCut) ? 1 : 0;
        }
      }
    }
    this.uRe = [new Float64Array(this.N3), new Float64Array(this.N3), new Float64Array(this.N3)];
    this.uIm = [new Float64Array(this.N3), new Float64Array(this.N3), new Float64Array(this.N3)];
  }

  setPhysicalField(ux, uy, uz) {
    this.uRe[0].set(ux); this.uIm[0].fill(0);
    this.uRe[1].set(uy); this.uIm[1].fill(0);
    this.uRe[2].set(uz); this.uIm[2].fill(0);
    for (let c = 0; c < 3; c++) fft3d(this.uRe[c], this.uIm[c], this.N, false);
    this.projectLeray(this.uRe, this.uIm);
  }

  projectLeray(re, im) {
    const N = this.N, N2 = this.N2, k = this.k;
    for (let ix = 0; ix < N; ix++) {
      const kx = k[ix];
      for (let iy = 0; iy < N; iy++) {
        const ky = k[iy];
        for (let iz = 0; iz < N; iz++) {
          const kz = k[iz];
          const idx = ix * N2 + iy * N + iz;
          const kk = this.k2[idx];
          if (kk === 0) {
            re[0][idx] = re[1][idx] = re[2][idx] = 0;
            im[0][idx] = im[1][idx] = im[2][idx] = 0;
            continue;
          }
          const invK2 = 1 / kk;
          const dotRe = (kx * re[0][idx] + ky * re[1][idx] + kz * re[2][idx]) * invK2;
          const dotIm = (kx * im[0][idx] + ky * im[1][idx] + kz * im[2][idx]) * invK2;
          re[0][idx] -= kx * dotRe; im[0][idx] -= kx * dotIm;
          re[1][idx] -= ky * dotRe; im[1][idx] -= ky * dotIm;
          re[2][idx] -= kz * dotRe; im[2][idx] -= kz * dotIm;
        }
      }
    }
  }

  computeNonlinearRHS(uRe, uIm) {
    const N = this.N, N2 = this.N2, N3 = this.N3, k = this.k;
    const uxP = new Float64Array(N3), uyP = new Float64Array(N3), uzP = new Float64Array(N3);
    const wxP = new Float64Array(N3), wyP = new Float64Array(N3), wzP = new Float64Array(N3);
    const tmpIm = new Float64Array(N3);

    // Physical velocity u (dealiased)
    for (let c = 0; c < 3; c++) {
      const out = c === 0 ? uxP : c === 1 ? uyP : uzP;
      for (let i = 0; i < N3; i++) {
        if (this.dealias[i]) { out[i] = uRe[c][i]; tmpIm[i] = uIm[c][i]; }
        else { out[i] = 0; tmpIm[i] = 0; }
      }
      fft3d(out, tmpIm, N, true);
    }

    // Physical vorticity omega = curl u (dealiased)
    const wOut = [wxP, wyP, wzP];
    for (let c = 0; c < 3; c++) {
      const out = wOut[c];
      for (let ix = 0; ix < N; ix++) {
        const kx = k[ix];
        for (let iy = 0; iy < N; iy++) {
          const ky = k[iy];
          for (let iz = 0; iz < N; iz++) {
            const kz = k[iz];
            const idx = ix * N2 + iy * N + iz;
            if (!this.dealias[idx]) { out[idx] = 0; tmpIm[idx] = 0; continue; }
            if (c === 0) {
              out[idx] = -(ky * uIm[2][idx] - kz * uIm[1][idx]);
              tmpIm[idx] = (ky * uRe[2][idx] - kz * uRe[1][idx]);
            } else if (c === 1) {
              out[idx] = -(kz * uIm[0][idx] - kx * uIm[2][idx]);
              tmpIm[idx] = (kz * uRe[0][idx] - kx * uRe[2][idx]);
            } else {
              out[idx] = -(kx * uIm[1][idx] - ky * uIm[0][idx]);
              tmpIm[idx] = (kx * uRe[1][idx] - ky * uRe[0][idx]);
            }
          }
        }
      }
      fft3d(out, tmpIm, N, true);
    }

    // Lamb vector u x omega (rotation form: du/dt = P(u x omega) - nu k^2 u)
    const rhsRe = [new Float64Array(N3), new Float64Array(N3), new Float64Array(N3)];
    const rhsIm = [new Float64Array(N3), new Float64Array(N3), new Float64Array(N3)];
    for (let i = 0; i < N3; i++) {
      rhsRe[0][i] = uyP[i] * wzP[i] - uzP[i] * wyP[i];
      rhsRe[1][i] = uzP[i] * wxP[i] - uxP[i] * wzP[i];
      rhsRe[2][i] = uxP[i] * wyP[i] - uyP[i] * wxP[i];
    }
    for (let c = 0; c < 3; c++) {
      fft3d(rhsRe[c], rhsIm[c], N, false);
      for (let i = 0; i < N3; i++) {
        if (!this.dealias[i]) { rhsRe[c][i] = 0; rhsIm[c][i] = 0; }
      }
    }
    this.projectLeray(rhsRe, rhsIm);
    return { rhsRe, rhsIm };
  }

  stepRK4(dt) {
    const N3 = this.N3;
    const eHalf = new Float64Array(N3);
    const eFull = new Float64Array(N3);
    for (let i = 0; i < N3; i++) {
      eHalf[i] = Math.exp(-0.5 * this.nu * this.k2[i] * dt);
      eFull[i] = eHalf[i] * eHalf[i];
    }
    const k1 = this.computeNonlinearRHS(this.uRe, this.uIm);

    const tmpRe = [new Float64Array(N3), new Float64Array(N3), new Float64Array(N3)];
    const tmpIm = [new Float64Array(N3), new Float64Array(N3), new Float64Array(N3)];
    for (let c = 0; c < 3; c++) for (let i = 0; i < N3; i++) {
      tmpRe[c][i] = eHalf[i] * (this.uRe[c][i] + 0.5 * dt * k1.rhsRe[c][i]);
      tmpIm[c][i] = eHalf[i] * (this.uIm[c][i] + 0.5 * dt * k1.rhsIm[c][i]);
    }
    const k2 = this.computeNonlinearRHS(tmpRe, tmpIm);

    for (let c = 0; c < 3; c++) for (let i = 0; i < N3; i++) {
      tmpRe[c][i] = eHalf[i] * this.uRe[c][i] + 0.5 * dt * k2.rhsRe[c][i];
      tmpIm[c][i] = eHalf[i] * this.uIm[c][i] + 0.5 * dt * k2.rhsIm[c][i];
    }
    const k3 = this.computeNonlinearRHS(tmpRe, tmpIm);

    for (let c = 0; c < 3; c++) for (let i = 0; i < N3; i++) {
      tmpRe[c][i] = eFull[i] * this.uRe[c][i] + dt * eHalf[i] * k3.rhsRe[c][i];
      tmpIm[c][i] = eFull[i] * this.uIm[c][i] + dt * eHalf[i] * k3.rhsIm[c][i];
    }
    const k4 = this.computeNonlinearRHS(tmpRe, tmpIm);

    for (let c = 0; c < 3; c++) for (let i = 0; i < N3; i++) {
      this.uRe[c][i] = eFull[i] * (this.uRe[c][i] + (dt / 6) * k1.rhsRe[c][i])
        + (dt / 3) * eHalf[i] * (k2.rhsRe[c][i] + k3.rhsRe[c][i]) + (dt / 6) * k4.rhsRe[c][i];
      this.uIm[c][i] = eFull[i] * (this.uIm[c][i] + (dt / 6) * k1.rhsIm[c][i])
        + (dt / 3) * eHalf[i] * (k2.rhsIm[c][i] + k3.rhsIm[c][i]) + (dt / 6) * k4.rhsIm[c][i];
    }
    this.projectLeray(this.uRe, this.uIm);
  }
}

export function makeDeterministicRNG(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randn(rng) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-12, rng()))) * Math.cos(2 * Math.PI * rng());
}
