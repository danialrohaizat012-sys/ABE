"use strict";

const { buildOrder, OrderError } = require("../lib/order");
const { createBill, siteUrl } = require("../lib/billplz");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let order;
  try {
    order = buildOrder(typeof req.body === "string" ? JSON.parse(req.body) : req.body);
  } catch (e) {
    const msg = e instanceof OrderError ? e.message : "Data tempahan tidak sah.";
    return res.status(400).json({ error: msg });
  }

  const c = order.customer;
  const base = siteUrl(req);

  try {
    const params = {
      name: c.name,
      email: c.email || "",
      mobile: c.phone,
      amount: String(Math.round(order.total * 100)), // sen
      description: (
        "ABE Candy " + order.pkg.name + " x" + order.qty +
        " | Pos " + (order.shipping ? "RM" + order.shipping : "percuma")
      ).slice(0, 200),
      callback_url: base + "/api/billplz-callback",
      redirect_url: base + "/api/billplz-return",
      // Alamat disimpan dalam bil supaya nampak di dashboard Billplz
      reference_1_label: "Alamat",
      reference_1: c.address.slice(0, 120),
      reference_2_label: "Poskod/Bandar/Negeri",
      reference_2: (c.postcode + " " + c.city + ", " + c.state).slice(0, 120)
    };
    if (!c.email) delete params.email; // Billplz perlukan e-mel ATAU mobile
    const bill = await createBill(params);
    return res.status(200).json({ url: bill.url, id: bill.id });
  } catch (e) {
    console.error("create-bill failed:", e.message);
    return res.status(502).json({ error: "Pembayaran tidak dapat dimulakan. Sila cuba lagi." });
  }
};
