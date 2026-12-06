# Serious Game Hub — UAS Pengembangan Game

Portal web berisi **5 Serious Game** interaktif, masing-masing memiliki **3 level bertingkat**, **sistem gamifikasi** (poin, badge, progress bar, leaderboard lokal, dan reward bintang), **tujuan pembelajaran yang jelas**, serta **panduan bermain singkat**.

## Daftar 5 Serious Game
1. **CyberShield** — Literasi keamanan siber & deteksi *phishing* (*Inspector / Skenario*)
2. **EcoSort Rush** — Pemilahan sampah Organik, Anorganik, B3, dan Residu (*Arcade Sorter*)
3. **AlgoPath** — Berpikir komputasional: sekuens, *loop*, dan *conditional* (*Grid Block Puzzle*)
4. **FinSmart** — Literasi keuangan mahasiswa, dana darurat, dan anti-*paylater* (*Resource Management*)
5. **NutriBalance** — Komposisi gizi seimbang (*Isi Piringku*) & batas gula/kalori (*Meal Crafting*)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi (Vercel / Static Hosting)

```bash
npm run build
npm run preview
```

Output build berada di folder `dist/`. Konfigurasi `vercel.json` sudah disertakan agar routing SPA berjalan normal saat halaman di-refresh.
