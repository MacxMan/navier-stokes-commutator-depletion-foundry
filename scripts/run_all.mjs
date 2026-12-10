/**
 * Master Deterministic Referee Verification Runner
 * Executes all 14 campaigns, certifies 14/14 ALL_VERIFIED, computes a canonical
 * SHA-256 referee digest over deterministic numerical outputs (excluding wall-clock
 * timings), and writes receipts/latest_verification.json & receipts/referee_digest.txt.
 *
 * Author: macxman
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { runCampaign1 } from "../src/campaign1_exact_3channel_law.mjs";
import { runCampaign2 } from "../src/campaign2_theorems234_32cubed_regularity.mjs";
import { runCampaign3 } from "../src/campaign3_restricted_euler_falsification.mjs";
import { runCampaign4 } from "../src/campaign4_triple_lock_three_wall_obstruction.mjs";
import { runCampaign5 } from "../src/campaign5_hou_even_z_two_scale_saddle.mjs";
import { runCampaign6 } from "../src/campaign6_theorem5_commutator_repeller.mjs";
import { runCampaign7 } from "../src/campaign7_theorem6_full_spectrum_elliptic_pressure.mjs";
import { runCampaign8 } from "../src/campaign8_theorems78_riccati_vise_dual_pressure_L32.mjs";
import { runCampaign9 } from "../src/campaign9_theorem9_betchov_quarter_floor.mjs";
import { runCampaign10 } from "../src/campaign10_theorems1011_DtQ_flux_localized_CKN.mjs";
import { runCampaign11 } from "../src/campaign11_theorems1213_axisymmetric_typeII_barrier.mjs";
import { runCampaign12 } from "../src/campaign12_theorems1415_dual_L32_liouville_5D_elliptic.mjs";
import { runCampaign13 } from "../src/campaign13_theorems1617_weak_L32_liouville_5D_kernel_L1.mjs";
import { runCampaign14 } from "../src/campaign14_theorems1819_large_amp_weighted_gamma_local_weak_ckn.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const receiptsDir = path.join(rootDir, "receipts");
fs.mkdirSync(receiptsDir, { recursive: true });

const t0 = performance.now();
const campaigns = [
  runCampaign1(),
  runCampaign2(),
  runCampaign3(),
  runCampaign4(),
  runCampaign5(),
  runCampaign6(),
  runCampaign7(),
  runCampaign8(),
  runCampaign9(),
  runCampaign10(),
  runCampaign11(),
  runCampaign12(),
  runCampaign13(),
  runCampaign14()
];
const elapsedMs = Math.round(performance.now() - t0);

const verifiedCount = campaigns.filter((c) => c.status === "VERIFIED").length;
const overallStatus = verifiedCount === campaigns.length ? "ALL_VERIFIED" : "VERIFICATION_FAILED";

// Canonical deterministic payload (no wall-clock timestamps or elapsedMs)
const canonicalPayload = {
  foundry: "navier-stokes-commutator-depletion-foundry",
  version: "10.0.0",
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
