"use strict";

const { verifySignature } = require("../lib/billplz");

/**
 * Pelanggan dihantar balik ke sini selepas bayar:
 *   ?billplz[id]=..&billplz[paid]=true&billplz[paid_at]=..&billplz[x_signature]=..
 * Sahkan signature, kemudian redirect ke page terima kasih.
 */
module.exports = function handler(req, res) {
  const url = new URL(req.url, "http://x");
  const q = url.searchParams;
  const fields = {};
  let signature = "";
  for (const [k, v] of q.entries()) {
    const m = /^billplz\[(.+)\]$/.exec(k);
    if (!m) continue;
    if (m[1] === "x_signature") signature = v;
    else fields["billplz" + m[1]] = v;
  }

  const valid = verifySignature(fields, signature);
  const paid = valid && fields.billplzpaid === "true";
  const status = !valid ? "invalid" : paid ? "paid" : "failed";

  const dest = "/terima-kasih.html?status=" + status +
    (fields.billplzid ? "&bill=" + encodeURIComponent(fields.billplzid) : "");
  res.statusCode = 302;
  res.setHeader("Location", dest);
  res.setHeader("Cache-Control", "no-store");
  res.end();
};
