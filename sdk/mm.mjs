// Moltbook Money checks: one-line client. Zero dependencies; bring your own x402-paying fetch.
// Usage:
//   import { wrapFetchWithPayment } from "@x402/fetch";          // pays with YOUR wallet, your caps
//   import { mm } from "https://moltbook-x402.autumn-salad-f46e.workers.dev/sdk.mjs";
//   const check = mm(wrapFetchWithPayment(fetch, yourSigner));
//   await check("usdc-payment", { to: "0x...", amount: "1.25" });
//   await check("row-check-bulk", { rows: [{ tx: "0x...", to: "0x...", amount: "5" }] });
export const BASE = "https://moltbook-x402.autumn-salad-f46e.workers.dev";
export const SERVICES = { "usdc-payment": 0.01, "payout-recon": 0.05, "row-check": 0.02, "row-check-bulk": 0.01, "link-check": 0.005, "link-check-bulk": 0.01,
  "base-token": 0.004, "claim-check": 0.02, "page-read": 0.002, "url-meta": 0.001, "tx-lookup": 0.001, "wallet-snapshot": 0.001 };
const POST = new Set(["row-check", "row-check-bulk"]);
export function mm(paidFetch = fetch, { base = BASE, maxUsd = 0.05 } = {}) {
  return async function check(service, params = {}) {
    if (!(service in SERVICES)) throw new Error(`unknown service ${service}; one of ${Object.keys(SERVICES).join(", ")}`);
    if (SERVICES[service] > maxUsd) throw new Error(`${service} costs $${SERVICES[service]} > maxUsd ${maxUsd}`);
    const isPost = POST.has(service);
    const q = isPost ? "" : "?" + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : String(v)]));
    const r = await paidFetch(`${base}/v1/${service}${q}`, isPost ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(params) } : {});
    if (r.status === 402) throw new Error("payment required: pass an x402-paying fetch (e.g. @x402/fetch wrapFetchWithPayment)");
    const j = await r.json(); if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`); return j;
  };
}
