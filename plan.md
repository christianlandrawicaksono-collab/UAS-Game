# Rencana Proyek UAS Pengembangan Game: 5 Serious Game Web Portal

**Target Pengumpulan:** Cyber, paling lambat **22 Desember 2026**  
**Target Nilai:** **100 / 100** (5 Serious Game lengkap × 20 poin)  
**Platform:** Website (1 Portal Web berisi 5 Game, di-host di **Vercel**)

---

## 1. Ringkasan Syarat Penilaian (Checklist Wajib per Game)

Setiap game wajib memenuhi **4 syarat** agar mendapat **20 poin penuh**:
1. **3 Level Bertingkat (12 poin):** Level 1, Level 2, dan Level 3 dapat dimainkan dari awal sampai selesai, dengan tingkat kesulitan atau materi yang meningkat.
2. **Elemen Gamifikasi (8 poin):** Minimal **2** dari: *poin, badge, leaderboard, progress bar, reward*. (Dalam proyek ini kita terapkan **semuanya** lewat sistem gamifikasi bersama + badge per game).
3. **Tujuan Serious:** Mengajarkan/melatih satu topik yang jelas dan terukur, bukan sekadar hiburan.
4. **Dapat Dimainkan + Panduan Singkat:** Build berjalan tanpa error di browser (dan siap di-zip jika Cyber meminta file build), disertai panduan cara bermain yang jelas.

---

## 2. Arsitektur & Tech Stack

- **Core Stack:** `Vite` + `React` + `TypeScript` + `Tailwind CSS` + `Lucide React` (ikon)
- **Game Interaktif / Arcade:** HTML5 `<canvas>` atau `KAPLAY` (khusus untuk game bertipe *real-time arcade* seperti *EcoSort Rush*)
- **Penyimpanan Data (Gamifikasi):** `localStorage` browser (aman 100% di Vercel tanpa risiko database mati/limit saat dinilai dosen, dilengkapi skor awal NPC untuk leaderboard)
- **Hosting & Deployment:** **Vercel** (Static Client-Side Build dari Vite `dist/`, nol risiko error SSR)

### Konsep Portal: *Serious Game Hub*
Semua 5 game berada dalam **1 aplikasi web** dengan komponen bersama:
- **Home / Hub Portal:** Menampilkan kartu 5 game, total poin global, koleksi badge, dan progres keseluruhan (`x / 15 level selesai`).
- **`GameShell` (Wrapper Bersama):** Setiap game otomatis memiliki:
  - Header level (`Level 1 / 2 / 3`) + **Progress Bar**
  - Penghitung **Poin & Streak**
  - Tombol **"Panduan & Tujuan Materi"** (modal singkat berisi cara main + materi edukasi)
  - Popup **Badge / Reward** saat menamatkan level atau mencapai syarat tertentu
  - Tab **Leaderboard Lokal** per game

---

## 3. Rekomendasi Repo GitHub (Starter & Referensi)

### A. Template Starter & Engine
1. **[phaserjs/template-react-ts](https://github.com/phaserjs/template-react-ts)**  
   Template resmi Phaser 3 + React + TypeScript (Vite) dengan *Event Bus*. Berguna sebagai referensi atau jika ingin menghubungkan canvas game dengan UI React (HUD poin, badge, progress bar).
2. **[phaserjs/template-nextjs](https://github.com/phaserjs/template-nextjs)**  
   Alternatif resmi Phaser 3 + TypeScript jika memilih Next.js. *(Catatan: jika memakai Next.js untuk game canvas, wajib menonaktifkan SSR pada komponen game).*
3. **[remarkablegames/kaplay-template](https://github.com/remarkablegames/kaplay-template)** & **[kaplayjs/create-kaplay](https://github.com/kaplayjs/create-kaplay)**  
   Template Vite + TypeScript untuk **KAPLAY** (penerus Kaboom.js). Sintaksnya sangat ringkas dan cocok untuk membuat game 2D arcade cepat.

### B. Referensi Serious Game & Gamifikasi
1. **[MoeJaafar/cybernet-awareness](https://github.com/MoeJaafar/cybernet-awareness)**  
   Contoh *serious game* berbasis skenario (Next.js + TypeScript) tentang literasi keamanan siber (*phishing*, *password*, *social engineering*). Sangat relevan sebagai inspirasi **Game 1 (CyberShield)**.
2. **[oleg-darkdev/dars-islam](https://github.com/oleg-darkdev/dars-islam)**  
   Koleksi 40+ mini educational games berbasis browser (TypeScript + Phaser 3) dengan progres level bertingkat. Berguna untuk melihat struktur pengelolaan banyak mini game dalam satu web.
3. **[KingSahil/gamified-education](https://github.com/KingSahil/gamified-education)**  
   Referensi aplikasi web edukasi berbasis React dengan fitur gamifikasi (poin, level, progress tracking).
4. **[alanblins/quizgame](https://github.com/alanblins/quizgame)**  
   Referensi implementasi game tanya-jawab/skenario berbasis Phaser.

---

## 4. Desain 5 Serious Game (3 Level + Gamifikasi)

### Game 1: **CyberShield** *(Keamanan Siber & Anti-Phishing)*
- **Tujuan Serious:** Melatih pemain mengenali tanda-tanda *phishing*, rekayasa sosial (*social engineering*), dan tautan/domain berbahaya.
- **Mekanik Gameplay:** *Inbox & Message Inspector* — pemain memeriksa simulasi email/chat, mengklik bagian mencurigakan (pengirim, URL, lampiran, nada mendesak), lalu memutuskan aksi (*Aman / Laporkan Phishing / Blokir*).
- **Progresi Level:**
  - **Level 1:** Phishing dasar (typo domain mencolok, iming-iming hadiah).
  - **Level 2:** Rekayasa sosial (mengaku kurir, bank, atau admin kampus meminta OTP).
  - **Level 3:** *Spear phishing* halus (domain mirip sekali, konteks pekerjaan/kuliah) dengan batas waktu per kasus.
- **Gamifikasi:** Poin akurasi + streak combo, Progress Bar kasus, Leaderboard, Badge (*"Waspada Link"*, *"Anti-OTP Scam"*, *"Cyber Guardian"*).

### Game 2: **EcoSort Rush** *(Pengelolaan Sampah & Ekonomi Sirkular)*
- **Tujuan Serious:** Mengajarkan pemilahan sampah Organik, Anorganik/Daur Ulang, B3 (Bahan Berbahaya & Beracun), dan Residu.
- **Mekanik Gameplay:** *Conveyor Belt / Arcade Sorter* (HTML5 Canvas / KAPLAY atau interaksi gerak cepat) — item sampah muncul berurutan dan harus diarahkan ke tong yang tepat sebelum melewati batas.
- **Progresi Level:**
  - **Level 1:** 2–3 kategori dasar (Organik & Anorganik), kecepatan lambat.
  - **Level 2:** Tambah kategori B3 (baterai bekas, lampu, obat kadaluarsa), kecepatan meningkat.
  - **Level 3:** Tambah item menjebak/Residu (kardus berminyak, popok, tisu kotor) + kecepatan tinggi & target skor ketat.
- **Gamifikasi:** Poin kecepatan + combo tanpa salah, Progress Bar target bersih, Leaderboard, Badge (*"Pilah Pemula"*, *"Penjaga B3"*, *"Zero Waste Hero"*).

### Game 3: **AlgoPath** *(Logika & Dasar Pemrograman)*
- **Tujuan Serious:** Melatih *computational thinking* (urutan langkah/sekuens, perulangan/*looping*, dan percabangan/*conditional*).
- **Mekanik Gameplay:** *Grid Block Puzzle* — pemain menyusun blok instruksi (`Maju`, `Belok Kiri`, `Belok Kanan`, `Repeat`, `If`) untuk menggerakkan robot melewati rintangan menuju tujuan.
- **Progresi Level:**
  - **Level 1:** Sekuens dasar pada grid sederhana (tanpa loop).
  - **Level 2:** Slot instruksi dibatasi sehingga pemain wajib menggunakan blok `Repeat (Loop)`.
  - **Level 3:** Grid dengan rintangan dinamis/kunci yang memerlukan blok kondisi `If`.
- **Gamifikasi:** Poin efisiensi (bonus jika langkah lebih sedikit), Progress Bar level & bintang (`★☆☆`–`★★★`), Leaderboard, Badge (*"Logic Starter"*, *"Loop Master"*, *"Algorithm Architect"*).

### Game 4: **FinSmart** *(Literasi Keuangan Mahasiswa)*
- **Tujuan Serious:** Melatih pengelolaan *cashflow* bulanan, membedakan kebutuhan vs keinginan, membangun dana darurat, dan menghindari jebakan utang konsumtif/*paylater*.
- **Mekanik Gameplay:** *Turn-based Resource Simulation* — pemain mengalokasikan uang bulanan ke pos Kebutuhan, Tabungan/Dana Darurat, dan Keinginan, lalu merespons kejadian mingguan (*random events* selama 4 minggu).
- **Progresi Level:**
  - **Level 1:** Pengelolaan anggaran standar (target akhir bulan saldo positif & kebutuhan pokok terpenuhi).
  - **Level 2:** Muncul godaan *flash sale / paylater* dan biaya tak terduga (harus menjaga dana darurat).
  - **Level 3:** Target tabungan lebih tinggi dengan kenaikan biaya hidup + event darurat beruntun.
- **Gamifikasi:** Poin kesehatan finansial, Progress Bar target tabungan, Leaderboard, Badge (*"Anti-Impulsif"*, *"Dana Darurat Siaga"*, *"CFO Mahasiswa"*).

### Game 5: **NutriBalance** *(Gizi Seimbang / Isi Piringku)*
- **Tujuan Serious:** Mengajarkan komposisi gizi seimbang (karbohidrat, protein, sayur/buah, air) serta pengendalian batas gula, garam, lemak, dan kalori harian.
- **Mekanik Gameplay:** *Meal Tray Crafting* — pemain meracik menu makanan sambil memantau bar indikator nutrisi *real-time* agar memenuhi target profil tanpa melebihi batas gula/kalori.
- **Progresi Level:**
  - **Level 1:** Meracik 1 porsi makan siang seimbang untuk aktivitas normal.
  - **Level 2:** Menyesuaikan menu untuk kondisi khusus (butuh protein tinggi / batas gula ketat).
  - **Level 3:** Meracik menu seharian penuh (pagi, siang, malam) dengan batas anggaran uang dan godaan *junk food*.
- **Gamifikasi:** Poin keseimbangan nutrisi, Progress Bar nutrisi & level, Leaderboard, Badge (*"Piring Seimbang"*, *"Low Sugar Pro"*, *"Ahli Gizi Muda"*).

---

## 5. Struktur Folder Project yang Disarankan

```text
uas-serious-games/
├── public/                 # Asset statis (favicon, audio sfx ringan jika perlu)
├── src/
│   ├── components/
│   │   ├── GameShell.tsx   # Wrapper UI bersama: Level, Progress Bar, Panduan, Badge, Leaderboard
│   │   ├── GuideModal.tsx  # Modal panduan singkat & tujuan pembelajaran
│   │   └── Leaderboard.tsx # Tabel leaderboard lokal (localStorage + NPC dummy)
│   ├── store/
│   │   └── gamification.ts # State management poin, badge, unlock level, progress
│   ├── games/
│   │   ├── cybershield/    # Game 1 + data skenario Lv 1-3
│   │   ├── ecosort/        # Game 2 + Canvas/KAPLAY sorter Lv 1-3
│   │   ├── algopath/       # Game 3 + Grid engine Lv 1-3
│   │   ├── finsmart/       # Game 4 + Event simulasi Lv 1-3
│   │   └── nutribalance/   # Game 5 + Data makanan & kalkulator nutrisi Lv 1-3
│   ├── pages/
│   │   └── HomeHub.tsx     # Halaman utama portal 5 game
│   ├── App.tsx             # Routing antar hub & 5 game
│   └── main.tsx
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vercel.json             # Wajib ada untuk SPA routing di Vercel
```

---

## 6. Setup yang Perlu Disiapkan di GitHub & Vercel

### A. Setup Repository GitHub
1. **Buat Repository Baru:**
   - Nama contoh: `uas-serious-games-hub`
   - Visibility: **Public** (disarankan agar dosen dapat memverifikasi source code jika perlu; atau Private jika hanya mengumpulkan link Vercel + ZIP).
2. **File Wajib di Root Repo:**
   - **`.gitignore`:** Pastikan mengecualikan `node_modules/`, `dist/`, `.env`, `.env.local`, dan file log/editor.
   - **`vercel.json`:** Penting agar saat user/dosen me-refresh halaman di route game (misal `/game/cybershield`), Vercel tidak menampilkan error `404 Not Found`:
     ```json
     {
       "rewrites": [
         { "source": "/(.*)", "destination": "/index.html" }
       ]
     }
     ```
   - **`README.md`:** Berisi:
     - Identitas (Nama, NIM, Mata Kuliah)
     - Link Live Demo Vercel
     - Daftar 5 Serious Game beserta tujuan edukasi & ringkasan Level 1–3
     - Panduan singkat cara bermain tiap game
     - Cara menjalankan secara lokal (`npm install`, `npm run dev`, `npm run build`)
3. **Alur Branch Sederhana (Supaya Aman dari Bug):**
   - Branch `main` khusus versi stabil yang otomatis ter-deploy ke **Vercel Production**.
   - Saat mengerjakan tiap game, gunakan branch fitur (misal `feat/cybershield`, `feat/ecosort`, dst.) lalu merge ke `main` setelah Level 1–3 selesai diuji. Setiap branch otomatis dapat *Preview URL* di Vercel.

### B. Setup Deployment di Vercel
1. Login ke [vercel.com](https://vercel.com) menggunakan akun **GitHub**.
2. Klik **Add New... → Project** lalu pilih repo `uas-serious-games-hub`.
3. Pastikan konfigurasi build:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Klik **Deploy**. Setelah itu, setiap `git push` ke `main` akan otomatis meng-update website.

### C. Persiapan Pengumpulan di Cyber (Jangan Terlewat!)
Karena rubrik menyebut *"File build berjalan tanpa error dan disertai panduan singkat"*:
- Uji seluruh game langsung dari **URL live Vercel** (bukan hanya `localhost`).
- Jalankan `npm run build` dan `npm run preview` secara lokal untuk memastikan build bersih tanpa error TypeScript/Vite.
- Siapkan arsip `.zip` berisi folder `dist/` (atau seluruh project tanpa `node_modules`) + `README.md` / panduan singkat + link Vercel untuk dilampirkan di Cyber sesuai format yang diminta dosen.

---

## 7. Timeline Eksekusi (6 – 22 Desember 2026)

| Tanggal | Target Pekerjaan |
|---|---|
| **6 – 7 Des** | Setup repo GitHub, init Vite + React + TS + Tailwind, buat `HomeHub`, `GameShell`, sistem gamifikasi (`localStorage`), dan tes deploy awal ke Vercel. |
| **8 – 9 Des** | Bangun **Game 1: CyberShield** (Level 1–3 + badge + panduan) & merge ke `main`. |
| **10 – 11 Des** | Bangun **Game 2: EcoSort Rush** (Level 1–3 + badge + panduan) & merge ke `main`. |
| **12 – 13 Des** | Bangun **Game 3: AlgoPath** (Level 1–3 + badge + panduan) & merge ke `main`. |
| **14 – 15 Des** | Bangun **Game 4: FinSmart** (Level 1–3 + badge + panduan) & merge ke `main`. |
| **16 – 17 Des** | Bangun **Game 5: NutriBalance** (Level 1–3 + badge + panduan) & merge ke `main`. |
| **18 – 19 Des** | Uji coba lengkap **15 level** (5 game × 3 level) di link live Vercel, cek konsol browser bebas error, perbaiki UI/responsivitas. |
| **20 – 21 Des** | Lengkapi `README.md`, panduan singkat di web, buat file `.zip` build untuk Cyber, dan siapkan link pengumpulan. |
| **22 Des** | **Batas akhir pengumpulan via Cyber** (usahakan submit di 21 Des untuk menghindari kendala server). |
