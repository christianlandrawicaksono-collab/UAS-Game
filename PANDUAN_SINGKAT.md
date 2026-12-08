# Panduan Singkat — MainSerius (5 Serious Game UAS Pengembangan Game)

> **Catatan Pengumpulan:** Silakan isi Nama, NIM, dan Link Live Vercel kamu di bagian bawah ini sebelum mengunggah atau mengirimkan ke dosen.

- **Nama:** *(Isi Nama Kamu)*
- **NIM:** *(Isi NIM Kamu)*
- **Link Live Demo (Vercel):** *(Tempel URL Vercel kamu di sini)*
- **Link Repository GitHub:** `https://github.com/christianlandrawicaksono-collab/UAS-Game`

---

## Ringkasan 5 Serious Game (Masing-Masing 3 Level + Gamifikasi)

Seluruh game dapat dimainkan langsung melalui satu portal web (**MainSerius**), dilengkapi **sistem skor, combo streak, bintang (1–3), badge (15 total), progress bar, leaderboard lokal, efek suara interaktif (dengan tombol mute), dan modal panduan singkat**.

| No | Nama Game | Topik Serious | Mekanik | Progresi Level 1 – 3 |
|---|---|---|---|---|
| 1 | **CyberShield** | Keamanan Siber & Anti-Phishing | Inspeksi Kotak Masuk Email/Chat | **Lv 1:** Phishing dasar & domain typo · **Lv 2:** Rekayasa sosial, kurir `.APK`, & OTP · **Lv 3:** *Spear phishing* + timer 30 detik |
| 2 | **EcoSort Rush** | Pengelolaan Sampah & Daur Ulang | Konveyor Arcade (Klik / Keyboard `1–4`) | **Lv 1:** Organik vs Anorganik · **Lv 2:** Tambah Limbah B3 · **Lv 3:** Item menjebak kategori Residu & tempo cepat |
| 3 | **AlgoPath** | Logika & Dasar Pemrograman | Blok Kode Grid + Simulator Robot | **Lv 1:** Sekuens dasar · **Lv 2:** Efisiensi *Loop* (`Repeat`) · **Lv 3:** Logika kondisional (`Jika Tembok`) |
| 4 | **FinSmart** | Literasi Keuangan Mahasiswa | Alokasi Anggaran & Simulasi 4 Minggu | **Lv 1:** Budgeting dasar · **Lv 2:** Jebakan Paylater & dana darurat · **Lv 3:** Inflasi & anti-investasi bodong |
| 5 | **NutriBalance** | Gizi Seimbang (*Isi Piringku*) | Racik Menu + Visual Piring & Bar Nutrisi | **Lv 1:** Makan siang seimbang · **Lv 2:** Protein tinggi & rendah gula ketat · **Lv 3:** Menu seharian hemat anggaran |

---

## Tips Pengujian Cepat untuk Dosen
1. Buka aplikasi melalui **Link Live Vercel** (paling cepat, tanpa instalasi).
2. Di halaman utama, pilih salah satu dari 5 game untuk langsung bermain.
3. Di bagian atas tiap game tersedia tombol:
   - **Panduan:** Membuka tujuan pembelajaran, langkah main, dan rincian Level 1–3.
   - **Peringkat:** Menampilkan leaderboard lokal dan koleksi badge game tersebut.
   - **Buka semua level:** Membuka Level 1, 2, dan 3 secara langsung jika ingin langsung menguji level lanjutan tanpa harus menamatkan level sebelumnya.
   - **Suara aktif / mati:** Mengatur efek suara game.

---

## Cara Menjalankan File Build Secara Lokal

### Opsi 1: Menjalankan Proyek Pengembangan (`dev`)
Pastikan **Node.js (v18+)** sudah terpasang:
```bash
npm install
npm run dev
```
Lalu buka alamat lokal yang muncul di terminal (biasanya `http://localhost:5173`).

### Opsi 2: Menjalankan Hasil Build Produksi (`dist/`)
Folder `dist/` di dalam arsip ini adalah hasil build siap pakai (`npm run build`). Untuk menjalankannya secara lokal:
```bash
npm install
npm run preview
```
Atau jalankan server statis apa pun pada folder `dist/` (misalnya `npx serve -s dist`).
