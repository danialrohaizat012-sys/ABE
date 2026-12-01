"use strict";

const config = require("../assets/js/config.js");

const MY_STATES = [
  "Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis",
  "Pulau Pinang", "Selangor", "Terengganu", "W.P. Kuala Lumpur", "W.P. Putrajaya",
  "Sabah", "Sarawak", "W.P. Labuan"
];

class OrderError extends Error {}

function str(v, max) {
  return typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

function normalisePhone(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "6" + d;
  return d;
}

/**
 * Sahkan input dari browser dan kira semula harga di server.
 * Jangan sekali-kali guna `total` yang dihantar oleh browser.
 */
function buildOrder(input) {
  input = input || {};
  const c = input.customer || {};

  const pkg = config.packages.find((p) => p.id === input.package_id);
  if (!pkg) throw new OrderError("Pakej tidak sah.");

  const qty = Number(input.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > config.maxQty) throw new OrderError("Kuantiti tidak sah.");

  const customer = {
    name: str(c.name, 80),
    phone: normalisePhone(c.phone),
    email: str(c.email, 120).toLowerCase(),
    address: str(c.address, 200),
    postcode: str(c.postcode, 5),
    city: str(c.city, 50),
    state: str(c.state, 30)
  };

  if (customer.name.length < 2) throw new OrderError("Nama tidak sah.");
  if (!/^601\d{8,9}$/.test(customer.phone)) throw new OrderError("Nombor telefon tidak sah.");
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) throw new OrderError("E-mel tidak sah.");
  if (customer.address.length < 5) throw new OrderError("Alamat tidak sah.");
  if (!/^\d{5}$/.test(customer.postcode)) throw new OrderError("Poskod tidak sah.");
  if (!customer.city) throw new OrderError("Bandar tidak sah.");
  if (!MY_STATES.includes(customer.state)) throw new OrderError("Negeri tidak sah.");

  const zone = config.sabahSarawakStates.includes(customer.state) ? "sabahSarawak" : "semenanjung";
  const subtotal = pkg.price * qty;
  const shipping = config.freeShippingMin && subtotal >= config.freeShippingMin ? 0 : config.shipping[zone].fee;
  const total = subtotal + shipping;

  return { pkg, qty, zone, subtotal, shipping, total, customer };
}

module.exports = { buildOrder, OrderError, config };
