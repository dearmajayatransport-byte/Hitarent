# Hita Rent Car Medan

Website rental mobil (partner Traveloka): kolom mobil, halaman detail, tombol Pesan ke Traveloka, chat langsung ke WhatsApp, dan admin dashboard (Firebase).

## 1. Firebase
1. Buat project di https://console.firebase.google.com
2. **Firestore Database** > Create database (production).
3. **Authentication** > Sign-in method > aktifkan **Email/Password**, lalu tambah satu user admin (Users > Add user).
4. **Firestore > Rules**: tempel isi `firestore.rules`, Publish.
5. **Project settings > Your apps > Web (</>)**: salin config ke `public/firebase-config.js`.

## 2. GitHub dan Vercel
```
git init && git add . && git commit -m "Hita Rent Car"
git branch -M main
git remote add origin https://github.com/USERNAME/hita-rent-car.git
git push -u origin main
```
Import repo di https://vercel.com/new (Framework: Other). Tidak perlu environment variable. Tambahkan domain Vercel ke **Authentication > Settings > Authorized domains** di Firebase.

## 3. Masuk ke admin
Buka alamat website Anda diikuti `/#admin`, contoh `https://nama-anda.vercel.app/#admin`. Link **Admin** juga ada di footer (bagian paling bawah halaman).
Pertama kali: login dengan email admin Firebase. Jika muncul "Akun belum menjadi admin", salin UID yang tampil, lalu di Firestore buat koleksi **admins** dengan Document ID = UID tersebut (isi field bebas, misal `ok: true`). Setelah itu klik **Isi data awal**.

## 4. WhatsApp
Di admin, kartu **WhatsApp & chat**: isi nomor (format 62812...), pesan sambutan, dan tombol cepat. Tombol chat di website membuka WhatsApp ke nomor itu dengan pesan yang sudah terisi.

## Fitur admin
Edit tiap mobil (harga, biaya area, zona, layanan, foto lewat unggah atau link, ulasan manual, productId/supplierId Traveloka), tambah dan hapus mobil.

## Opsional
Folder `opsional-n8n` berisi fungsi chat dan workflow n8n lama. Tidak dipakai dan tidak ikut deploy.
