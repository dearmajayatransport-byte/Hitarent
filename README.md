# Hita Rent Car Medan

Website rental mobil (partner Traveloka) dengan admin dashboard, database Firebase, dan chat yang tersambung ke n8n.

```
Browser ──> Firestore (mobil, pengaturan)           [baca publik, tulis admin]
Browser ──> /api/chat (Vercel) ──> n8n webhook ──> AI/balasan
                 └─> Firestore (log chat)           [hanya server & admin]
```

## 1. Firebase
1. Buat project di https://console.firebase.google.com
2. **Build > Firestore Database** > Create database (mode production).
3. **Build > Authentication** > Sign-in method > aktifkan **Email/Password**, lalu tambah satu user admin (Users > Add user).
4. **Firestore > Rules**: tempel isi `firestore.rules` lalu Publish.
5. **Project settings > Your apps > Web (</>)**: salin config ke `public/firebase-config.js`.
6. **Project settings > Service accounts > Generate new private key**: dipakai untuk env Vercel (langkah 3).
7. Jadikan user tadi admin: buka website `/#admin`, login, salin UID yang tampil, lalu di Firestore buat koleksi **admins** dengan Document ID = UID tersebut (isi field bebas, misal `ok: true`).
8. Di admin klik **Isi data awal** untuk mengisi 4 mobil contoh.

## 2. GitHub
```
git init && git add . && git commit -m "Hita Rent Car"
git branch -M main
git remote add origin https://github.com/USERNAME/hita-rent-car.git
git push -u origin main
```

## 3. Vercel
Import repo di https://vercel.com/new (Framework: Other). Tambah Environment Variables (lihat `.env.example`):

| Nama | Isi |
|---|---|
| FIREBASE_PROJECT_ID | `project_id` dari JSON service account |
| FIREBASE_CLIENT_EMAIL | `client_email` dari JSON |
| FIREBASE_PRIVATE_KEY | `private_key` dari JSON (tetap dengan `\n`) |
| N8N_WEBHOOK_URL | Production URL webhook n8n |
| N8N_WEBHOOK_SECRET | string acak, sama dengan di n8n |

Deploy ulang setelah env diisi. Tambahkan domain Vercel Anda ke **Authentication > Settings > Authorized domains** di Firebase.

## 4. n8n
1. Import `n8n/hita-chat-workflow.json`.
2. Pada node **Webhook**, buat credential *Header Auth*: nama header `X-Webhook-Secret`, nilai = `N8N_WEBHOOK_SECRET`.
3. Pasang credential OpenAI (atau ganti model lain) di node **OpenAI Chat Model**.
4. Aktifkan workflow, salin **Production URL** ke `N8N_WEBHOOK_URL`.

Kontrak webhook:
- Masuk (POST JSON): `{ sessionId, message, page, cars: [{name, seat, bag, pricePerDay, feeArea1, feeArea2, desc}] }`
- Balasan: `{ "reply": "teks balasan" }`

Workflow contoh ini belum diuji di instance n8n Anda. Setelah import, periksa tiap node dan sambungan credential-nya.

## Catatan
- Foto mobil dikecilkan di browser lalu disimpan di Firestore (maks. sekitar 900 KB per gambar), jadi tidak perlu Firebase Storage.
- Riwayat chat ada di admin (bagian bawah) dan di koleksi `chats`.
- Tanpa isi `firebase-config.js`, website tetap tampil dengan data contoh.

## Tombol Pesan -> Traveloka
Tombol **Pesan** membuka pilihan tanggal, lalu mengarah ke halaman pesanan Traveloka (`/car-rental/detail`) dengan tanggal, jam, `productId`, `supplierId`, dan `productName` mobil tersebut.
Di Admin isi tiga kolom ini untuk tiap mobil (ambil dari link Traveloka produknya): `productId`, `productName`, `supplierId`. Mobil yang `productId`-nya kosong akan memakai WhatsApp.

## Foto, ulasan, dan popup
- **Foto unit:** di Admin, tiap mobil bisa diberi foto dengan unggah file atau tempel link gambar (https). Jika situs asal mengizinkan, gambar disalin dan disimpan sendiri; jika tidak, link dipakai langsung. Foto Veloz bawaan ada di `public/img/veloz.webp`.
- **Ulasan:** diisi manual di Admin, satu baris per ulasan dengan format `Nama | Rating | Isi ulasan`. Isi dengan ulasan asli dari halaman Traveloka Anda.
- **Popup Refund & Reschedule:** tampil di tengah layar; tutup dengan tombol X, tombol Mengerti, klik di luar kotak, atau Esc.
