# Vault — Penyimpanan Pribadi via Google Drive

Website pribadi untuk upload, lihat, unduh, dan hapus file dari berbagai
device — file-nya sendiri tetap disimpan di Google Drive-mu, situs ini
cuma jadi tampilan aksesnya. Login memakai akun Google-mu sendiri (dibatasi
hanya 1 email lewat whitelist).

**Cara kerja singkat:** setelah kamu login dengan Google dan menyetujui
akses, backend menyimpan *refresh token* Google (terenkripsi) di Firestore.
Setiap kali browser butuh bicara ke Drive, backend menerbitkan *access
token* yang berumur pendek (~1 jam) supaya browser bisa upload/list/unduh
langsung ke Google Drive API tanpa file lewat server Vercel dulu (ini
menghindari batas ukuran body di Vercel Functions).

## 1. Setup Google Cloud Console

1. Buka [console.cloud.google.com](https://console.cloud.google.com) → buat
   project baru (atau pakai yang sudah ada).
2. **APIs & Services > Library** → cari "Google Drive API" → **Enable**.
3. **APIs & Services > OAuth consent screen**:
   - User type: **External** (kalau bukan Google Workspace) atau
     **Internal** (kalau punya Workspace).
   - Isi nama app, email, dst. Scope tidak perlu ditambah manual.
   - Di bagian **Test users**, tambahkan email Google-mu sendiri (selama
     app masih status "Testing", cuma email yang terdaftar di sini yang
     bisa login — ini justru pas untuk kebutuhan pribadi, jangan submit
     app untuk verifikasi Google).
4. **APIs & Services > Credentials** → **Create Credentials > OAuth client
   ID** → tipe **Web application**.
   - **Authorized redirect URIs**, tambahkan:
     `https://namadomainmu.vercel.app/api/auth/callback`
     (dan `http://localhost:3000/api/auth/callback` kalau mau tes lokal)
   - Simpan **Client ID** dan **Client Secret**.

## 2. Setup Firebase (Firestore)

1. Buka [console.firebase.google.com](https://console.firebase.google.com)
   → **Add project** → beri nama (misal `vault-personal`) → ikuti wizard
   sampai selesai (Google Analytics boleh dimatikan, tidak dipakai).
2. Di sidebar kiri, buka **Build > Firestore Database** → **Create
   database** → pilih lokasi (terdekat, misal `asia-southeast1`) → mode
   **Start in production mode** → **Enable**.
   - Tidak perlu mengatur Security Rules secara khusus, karena Firestore
     di sini hanya pernah diakses lewat Admin SDK dari backend (service
     account), tidak pernah langsung dari browser.
3. Ambil kredensial service account: klik ikon gear di sebelah "Project
   Overview" → **Project settings** → tab **Service accounts** →
   **Generate new private key** → akan terunduh file `.json`.
4. Buka file JSON itu, kamu butuh 3 nilai dari dalamnya:
   - `project_id` → jadi `FIREBASE_PROJECT_ID`
   - `client_email` → jadi `FIREBASE_CLIENT_EMAIL`
   - `private_key` → jadi `FIREBASE_PRIVATE_KEY` (copy apa adanya, termasuk
     `-----BEGIN PRIVATE KEY-----` dan `\n` di dalamnya — saat ditempel ke
     Vercel, biarkan sebagai satu baris teks dengan `\n` literal, kode di
     `lib/firebase.js` sudah menangani konversinya)

Dua "tabel" yang dipakai (`drive_tokens` dan `app_config`) tidak perlu
dibuat manual — Firestore otomatis membuat collection & document saat
pertama kali kamu login lewat aplikasi ini.

## 3. Environment variables

Salin `.env.example` jadi `.env` untuk lokal, lalu isi. Generate dua kunci
rahasia:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"        # SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"     # ENCRYPTION_KEY
```

Di Vercel: **Project Settings > Environment Variables**, tambahkan semua
variabel yang ada di `.env.example` (gunakan domain Vercel asli untuk
`GOOGLE_REDIRECT_URI`, sesuaikan juga di Google Cloud Console).

## 4. Install & jalankan

```bash
npm install
npm run dev          # frontend di localhost:5173
vercel dev           # kalau mau test /api routes sekaligus, di terminal lain
```

Untuk pengujian lokal penuh (frontend + API routes), pakai `vercel dev`
saja (butuh `npm i -g vercel` lalu `vercel link` sekali).

## 5. Deploy

```bash
vercel --prod
```

Atau hubungkan repo GitHub-nya ke Vercel dan biarkan auto-deploy setiap
push.

## 6. Login pertama kali

Buka situsnya, klik **Masuk dengan Google**, pilih akun yang sudah
didaftarkan sebagai test user & `ALLOWED_EMAIL`. Google akan minta
persetujuan akses Drive — setujui. Refresh token otomatis tersimpan
(terenkripsi) di Firestore, dan folder **"WebVault"** otomatis dibuat di
Drive-mu untuk menampung semua file yang diupload lewat situs ini.

Setelah itu kamu bisa akses situs dari device manapun, tinggal login
dengan akun Google yang sama.

## Catatan keamanan & batasan

- Scope yang dipakai adalah `drive.file` — artinya app **hanya bisa
  melihat/mengelola file yang dibuat lewat app ini sendiri** (folder
  WebVault), bukan seluruh isi Drive-mu. Ini sengaja dibuat sempit demi
  keamanan.
- Kalau suatu saat kamu revoke akses app ini dari
  [myaccount.google.com/permissions](https://myaccount.google.com/permissions),
  refresh token yang tersimpan akan mati — tinggal login ulang untuk dapat
  yang baru.
- Access token yang dikirim ke browser hidup singkat (~1 jam) dan hanya
  dipegang di memori React (bukan localStorage), tapi tetap perlakukan
  situs ini seperti aplikasi pribadi biasa — jangan buka sesi login di
  device/browser yang dipakai bersama orang lain.
- File besar diupload langsung dari browser ke Google (resumable upload),
  jadi tidak kena batas ukuran body Vercel Functions (4.5 MB).
