// Pattern: verify every payout batch right after you send it (0.01 USDC for 50 rows).
import { wrapFetchWithPayment } from "@x402/fetch";
import { mm } from "../sdk/mm.mjs";
export async function verifyPayouts(signer, payouts /* [{tx,to,amount}] */) {
  const check = mm(wrapFetchWithPayment(fetch, signer), { maxUsd: 0.01 });
  const res = await check("row-check-bulk", { rows: payouts });
  if (!res.allVerified) console.warn("payout mismatch:", res.results.filter(r => r.verdict !== "verified"));
  return res;
}
