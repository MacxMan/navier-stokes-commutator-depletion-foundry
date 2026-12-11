/**
 * Master Deterministic Referee Verification Runner
 * Executes all 22 campaigns across a bounded built-in worker_threads pool
 * (assembling results in strict canonical order 1..22 so the canonical SHA-256
 * referee digest is 100% bit-for-bit identical to serial execution), certifies
 * 22/22 ALL_VERIFIED, and writes receipts/latest_verification.json &
 * receipts/referee_digest.txt.
 *
 * Author: macxman
 */

import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { Worker, isMainThread, parentPort, workerData } from "worker_threads";

const CAMPAIGN_SPECS = [
  { file: "../src/campaign1_exact_3channel_law.mjs", exportName: "runCampaign1" },
  { file: "../src/campaign2_theorems234_32cubed_regularity.mjs", exportName: "runCampaign2" },
  { file: "../src/campaign3_restricted_euler_falsification.mjs", exportName: "runCampaign3" },
  { file: "../src/campaign4_triple_lock_three_wall_obstruction.mjs", exportName: "runCampaign4" },
  { file: "../src/campaign5_hou_even_z_two_scale_saddle.mjs", exportName: "runCampaign5" },
  { file: "../src/campaign6_theorem5_commutator_repeller.mjs", exportName: "runCampaign6" },
  { file: "../src/campaign7_theorem6_full_spectrum_elliptic_pressure.mjs", exportName: "runCampaign7" },
  { file: "../src/campaign8_theorems78_riccati_vise_dual_pressure_L32.mjs", exportName: "runCampaign8" },
  { file: "../src/campaign9_theorem9_betchov_quarter_floor.mjs", exportName: "runCampaign9" },
  { file: "../src/campaign10_theorems1011_DtQ_flux_localized_CKN.mjs", exportName: "runCampaign10" },
  { file: "../src/campaign11_theorems1213_axisymmetric_typeII_barrier.mjs", exportName: "runCampaign11" },
  { file: "../src/campaign12_theorems1415_dual_L32_liouville_5D_elliptic.mjs", exportName: "runCampaign12" },
  { file: "../src/campaign13_theorems1617_weak_L32_liouville_5D_kernel_L1.mjs", exportName: "runCampaign13" },
  { file: "../src/campaign14_theorems1819_large_amp_weighted_gamma_local_weak_ckn.mjs", exportName: "runCampaign14" },
  { file: "../src/campaign15_theorems2021_unconditional_all_p_and_visc_subtracted_bkm.mjs", exportName: "runCampaign15" },
  { file: "../src/campaign16_theorems2223_direction_relaxation_and_axis_shield.mjs", exportName: "runCampaign16" },
  { file: "../src/campaign17_theorems2425_sharp_cf_reconnection_and_5d_prodi_serrin.mjs", exportName: "runCampaign17" },
  { file: "../src/campaign18_theorems2627_coupled_lambda0_lyapunov_and_subquadratic_peak_morrey.mjs", exportName: "runCampaign18" },
  { file: "../src/campaign19_theorems2829_broad_front_antisymmetry_degiorgi_and_nullsheet_morrey.mjs", exportName: "runCampaign19" },
  { file: "../src/campaign20_theorems3031_endgame_far_axis_decoupling_cf_bridge_and_barriers.mjs", exportName: "runCampaign20" },
  { file: "../src/campaign21_theorems3233_negativity_self_selecting_scope_and_spacetime_commutator.mjs", exportName: "runCampaign21" },
  { file: "../src/campaign22_theorems3435_dual_exponent_hyperbola_cz_cubic_holonomy.mjs", exportName: "runCampaign22" }
];

if (!isMainThread) {
  const mod = await import(workerData.file);
  const res = mod[workerData.exportName]();
  parentPort.postMessage(res);
} else {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const rootDir = path.resolve(__dirname, "..");
  const receiptsDir = path.join(rootDir, "receipts");
  fs.mkdirSync(receiptsDir, { recursive: true });

  const t0 = performance.now();
  const maxWorkers = Math.max(1, Math.min(os.cpus().length, 4));
  const campaigns = new Array(CAMPAIGN_SPECS.length);
  let nextIdx = 0;

  async function runWorkerPool() {
    const runners = Array.from({ length: maxWorkers }, async () => {
      while (true) {
        const idx = nextIdx++;
        if (idx >= CAMPAIGN_SPECS.length) break;
        const spec = CAMPAIGN_SPECS[idx];
        campaigns[idx] = await new Promise((resolve, reject) => {
          const w = new Worker(__filename, { workerData: spec });
          w.on("message", resolve);
          w.on("error", reject);
          w.on("exit", (code) => {
            if (code !== 0) reject(new Error(`Worker for ${spec.exportName} exited with code ${code}`));
          });
        });
      }
    });
    await Promise.all(runners);
  }

  await runWorkerPool();
  const elapsedMs = Math.round(performance.now() - t0);

  const verifiedCount = campaigns.filter((c) => c.status === "VERIFIED").length;
  const overallStatus = verifiedCount === campaigns.length ? "ALL_VERIFIED" : "VERIFICATION_FAILED";

  // Canonical deterministic payload (no wall-clock timestamps or elapsedMs)
  const canonicalPayload = {
    foundry: "navier-stokes-commutator-depletion-foundry",
    version: "18.0.0",
    author: "macxman",
    overallStatus,
    verifiedCount,
    totalCampaigns: campaigns.length,
    campaigns
  };

  const canonicalJson = JSON.stringify(canonicalPayload, null, 2);
  const fullSha256 = crypto.createHash("sha256").update(canonicalJson).digest("hex");
  const refereeDigest16 = fullSha256.slice(0, 16);

  const receipt = {
    ...canonicalPayload,
    refereeDigest16,
    fullSha256,
    elapsedMs
  };

  fs.writeFileSync(path.join(receiptsDir, "latest_verification.json"), JSON.stringify(receipt, null, 2) + "\n");
  fs.writeFileSync(path.join(receiptsDir, "referee_digest.txt"), `${refereeDigest16}\n${fullSha256}\n`);

  console.log(JSON.stringify({
    foundry: canonicalPayload.foundry,
    version: canonicalPayload.version,
    overallStatus,
    verifiedCount: `${verifiedCount}/${campaigns.length}`,
    refereeDigest16,
    elapsedMs,
    summaries: campaigns.map((c) => ({ campaign: c.campaign, status: c.status }))
  }, null, 2));

  if (overallStatus !== "ALL_VERIFIED") {
    process.exit(1);
  }
}
