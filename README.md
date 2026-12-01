# ABE Candy — Landing Page (Vercel + Billplz)

Landing page jualan satu produk, mobile-first. Frontend statik + 3 serverless function untuk Billplz.

```
index.html               landing page
terima-kasih.html        status selepas bayar
assets/js/config.js      HARGA, pakej, kos pos, WhatsApp (dikongsi frontend & backend)
assets/js/main.js        logik borang
assets/css/style.css
api/create-bill.js       POST — sahkan tempahan, kira semula harga, cipta bil Billplz
api/billplz-callback.js  Billplz → server (sahkan X-Signature; tempat letak notifikasi)
api/billplz-return.js    Billplz → pelanggan (sahkan signature → terima-kasih.html)
lib/                     kod kongsi
```

## 1. Deploy ke Vercel
1. vercel.com → **Add New → Project** → import repo `ABE`.
2. Framework preset: **Other**. Tiada build command. Deploy.

## 2. Harga
Edit `assets/js/config.js` (pakej, `price`, `was`, kos pos, `freeShippingMin`, `whatsapp`).
Server guna fail yang sama, jadi harga yang dicaj = harga yang dipaparkan.

## 3. Hidupkan Billplz
1. Billplz dashboard → **Settings → Keys & Integration**: ambil *API Secret Key* dan *X Signature Key*
   (hidupkan X Signature). Cipta **Collection** dan salin ID-nya.
2. Vercel → Project → **Settings → Environment Variables** (lihat `.env.example`):
   `BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_X_SIGNATURE`,
   `BILLPLZ_SANDBOX=true` (uji dulu di billplz-sandbox.com), `SITE_URL` (pilihan).
3. Dalam `config.js`, tukar `checkoutEndpoint: "/api/create-bill"` dan push.
4. Uji bayar di sandbox → bila OK, tukar key ke production dan `BILLPLZ_SANDBOX=false`, redeploy.

Selagi `checkoutEndpoint` kosong, borang hantar tempahan ke WhatsApp.

Alamat pelanggan disimpan dalam bil (Reference 1 & 2), jadi semua tempahan boleh dilihat di dashboard Billplz.
Sahkan bayaran melalui dashboard / callback — bukan dari page terima kasih sahaja.

## Lokal
```bash
npx vercel dev
```
