/*
 * ABE Candy — tetapan kedai.
 * Fail ini dikongsi oleh page (browser) DAN backend Billplz (api/*.js),
 * jadi harga yang dicaj sentiasa sama dengan harga yang dipaparkan.
 *
 * TODO sebelum live:
 *  - Isi harga pakej & kos pos sebenar.
 *  - Isi nombor WhatsApp sebenar (format 60XXXXXXXXX, tanpa + atau -).
 *  - Selepas env Billplz diisi di Vercel, tukar checkoutEndpoint ke "/api/create-bill".
 */
(function (config) {
  if (typeof module !== "undefined" && module.exports) module.exports = config;
  else window.ABE_CONFIG = config;
})({
  brand: "ABE Candy",

  // Nombor WhatsApp untuk pertanyaan & tempahan sementara (sebelum Billplz).
  whatsapp: "60123456789",

  // "" = tempahan dihantar ke WhatsApp.
  // "/api/create-bill" = bayar melalui Billplz (perlukan env di Vercel, lihat README.md).
  checkoutEndpoint: "",

  currency: "RM",

  // Harga contoh — WAJIB ditukar.
  packages: [
    { id: "p1", name: "1 Pek", desc: "Cuba dulu",          qty: 1, price: 25, was: null, badge: null },
    { id: "p3", name: "3 Pek", desc: "Paling ramai pilih", qty: 3, price: 65, was: 75,   badge: "POPULAR" },
    { id: "p5", name: "5 Pek", desc: "Paling jimat",       qty: 5, price: 99, was: 125,  badge: "JIMAT" }
  ],
  defaultPackage: "p3",
  maxQty: 20,

  // Kos penghantaran ikut zon.
  shipping: {
    semenanjung: { label: "Semenanjung Malaysia", fee: 8 },
    sabahSarawak: { label: "Sabah / Sarawak / Labuan", fee: 15 }
  },
  sabahSarawakStates: ["Sabah", "Sarawak", "W.P. Labuan"],

  // Pos percuma jika subtotal >= nilai ini (null untuk matikan).
  freeShippingMin: 99
});
