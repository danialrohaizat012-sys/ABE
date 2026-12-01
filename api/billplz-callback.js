"use strict";

const { verifySignature } = require("../lib/billplz");

/**
 * Billplz POST ke sini (server-to-server) bila status bil berubah.
 * Ini sumber kebenaran untuk "dah bayar". Tambah notifikasi (Telegram/e-mel/DB) di bawah.
 */
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const body = Object.assign({}, req.body || {});
  const signature = body.x_signature;
  delete body.x_signature;

  if (!verifySignature(body, signature)) {
    console.warn("Billplz callback: signature tidak sah", body.id);
    return res.status(401).end();
  }

  if (body.paid === "true") {
    console.log("PAID", { id: body.id, amount: body.paid_amount, paid_at: body.paid_at });
    // TODO: hantar notifikasi tempahan baru (cth. Telegram bot) di sini.
  } else {
    console.log("Billplz status", { id: body.id, state: body.state });
  }

  return res.status(200).send("OK");
};
