/*
 * ABE Candy — tetapan kedai.
 * Ubah nilai di sini sahaja; index.html & main.js baca semua dari sini.
 *
 * TODO sebelum live:
 *  - Sahkan harga pakej & kos pos dengan pemilik produk.
 *  - Isi nombor WhatsApp sebenar (format 60XXXXXXXXX, tanpa + atau -).
 *  - Bila Billplz siap, isi `checkoutEndpoint` (lihat README.md).
 */
window.ABE_CONFIG = {
  brand: "ABE Candy",

  // Nombor WhatsApp untuk pertanyaan & tempahan sementara (sebelum Billplz).
  whatsapp: "60123456789",

  // URL backend yang cipta bil Billplz dan pulangkan { url: "https://www.billplz.com/bills/..." }.
  // Biarkan kosong ("") — borang akan hantar tempahan melalui WhatsApp.
  checkoutEndpoint: "",

  currency: "RM",

  // Harga contoh — WAJIB disahkan.
  packages: [
    { id: "p1",  name: "1 Pek",  desc: "Cuba dulu",           qty: 1, price: 25,  was: null, badge: null },
    { id: "p3",  name: "3 Pek",  desc: "Paling ramai pilih",  qty: 3, price: 65,  was: 75,   badge: "POPULAR" },
    { id: "p5",  name: "5 Pek",  desc: "Paling jimat",        qty: 5, price: 99,  was: 125,  badge: "JIMAT" }
  ],
  defaultPackage: "p3",

  // Kos penghantaran ikut zon.
  shipping: {
    semenanjung: { label: "Semenanjung Malaysia", fee: 8 },
    sabahSarawak: { label: "Sabah / Sarawak / Labuan", fee: 15 }
  },
  // Pos percuma jika jumlah >= nilai ini (null untuk matikan).
  freeShippingMin: 99
};
