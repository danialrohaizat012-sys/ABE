# ABE Candy — Landing Page

Landing page jualan satu produk (mobile-first). HTML/CSS/JS statik, tiada build step.

```
index.html
assets/css/style.css
assets/js/config.js   ← harga, pakej, kos pos, WhatsApp, endpoint Billplz
assets/js/main.js
assets/img/           ← gambar WebP (640 & 1080)
assets/video/         ← video maskot (720p, ~1.3MB)
```

## Edit harga / pakej
Semua dalam `assets/js/config.js`. Harga sekarang **contoh sahaja** — sahkan dengan pemilik.

## Pembayaran
- `checkoutEndpoint: ""` → borang hantar tempahan ke WhatsApp (mod sementara).
- Bila Billplz siap, isi `checkoutEndpoint` dengan URL backend. Frontend akan `POST` JSON:

```json
{
  "package_id": "p3", "package_name": "3 Pek", "qty": 1,
  "subtotal": 65, "shipping": 0, "total": 65,
  "customer": { "name": "", "phone": "60123456789", "email": null,
                "address": "", "postcode": "", "city": "", "state": "" }
}
```

Backend mesti **kira semula jumlah di server** (jangan percaya `total` dari browser), cipta bil Billplz
(`POST /api/v3/bills`, amaun dalam sen), dan pulangkan `{ "url": "<billplz bill url>" }`.
Secret key Billplz hanya di server — jangan letak dalam `config.js`.

## Jalankan secara lokal
```bash
python3 -m http.server 8000
```
