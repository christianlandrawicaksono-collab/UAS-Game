# MainSerius — Portal 5 Serious Game Interaktif

Portal web bertema **Playful Tactile Toybox** untuk Proyek UAS Pengembangan Game berisi **5 Serious Game lengkap**, masing-masing memiliki **3 level bertingkat**, **elemen gamifikasi** (poin, combo, bintang, badge, progress bar, leaderboard lokal), **efek suara Web Audio + confetti**, **tujuan pembelajaran yang jelas**, serta **panduan bermain singkat**.

## Daftar 5 Serious Game
1. **CyberShield** — Literasi keamanan siber & deteksi *phishing* (*Inspeksi Kotak Masuk*)
2. **EcoSort Rush** — Pemilahan sampah Organik, Anorganik, B3, dan Residu (*Konveyor Arcade*)
3. **AlgoPath** — Berpikir komputasional: sekuens, *loop*, dan *conditional* (*Blok Kode Grid*)
4. **FinSmart** — Literasi keuangan mahasiswa, dana darurat, dan anti-*paylater* (*Simulasi Anggaran 4 Minggu*)
5. **NutriBalance** — Komposisi gizi seimbang (*Isi Piringku*) & batas gula/kalori (*Racik Piring Gizi*)

## Tech Stack
- **Vite + React + TypeScript + Tailwind CSS**
- **canvas-confetti** & **Web Audio API** (efek suara prosedural tanpa file audio eksternal)
- **Vercel** (`vercel.json` sudah dikonfigurasi untuk *SPA rewrites*)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run preview
```

Lihat [PANDUAN_SINGKAT.md](./PANDUAN_SINGKAT.md) untuk panduan lengkap pengujian dan pengumpulan tugas.
