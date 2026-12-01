"use strict";

const crypto = require("crypto");

function apiBase() {
  return process.env.BILLPLZ_SANDBOX === "true"
    ? "https://www.billplz-sandbox.com/api/v3"
    : "https://www.billplz.com/api/v3";
}

function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error("Env " + name + " belum diset di Vercel.");
  return v;
}

/** Cipta bil Billplz. `params` ikut dokumentasi POST /v3/bills. */
async function createBill(params) {
  const key = requireEnv("BILLPLZ_API_KEY");
  const body = new URLSearchParams(
    Object.assign({ collection_id: requireEnv("BILLPLZ_COLLECTION_ID") }, params)
  );
  const res = await fetch(apiBase() + "/bills", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(key + ":").toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data.error && [].concat(data.error.message).join(", ")) || "HTTP " + res.status;
    throw new Error("Billplz: " + msg);
  }
  return data;
}

/**
 * Sahkan X-Signature Billplz.
 * `fields` = objek rata (tanpa x_signature). Untuk redirect, kunci ialah
 * "billplzid", "billplzpaid", "billplzpaid_at" (tanpa kurungan).
 */
function verifySignature(fields, signature) {
  const secret = process.env.BILLPLZ_X_SIGNATURE;
  if (!secret || !signature) return false;
  const source = Object.keys(fields)
    .map((k) => k + (fields[k] == null ? "" : String(fields[k])))
    .sort()
    .join("|");
  const expected = crypto.createHmac("sha256", secret).update(source).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function siteUrl(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const proto = req.headers["x-forwarded-proto"] || "https";
  return proto + "://" + req.headers.host;
}

module.exports = { createBill, verifySignature, siteUrl };
