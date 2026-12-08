import type { GameId, GameMetadata } from '../types/game';

export const GAMES_CATALOG: GameMetadata[] = [
  {
    id: 'cybershield',
    title: 'CyberShield',
    subtitle: 'Detektif phishing dan keamanan digital',
    category: 'Keamanan Siber',
    seriousGoal:
      'Melatih kemampuan mengenali email atau pesan phishing, domain palsu, dan teknik rekayasa sosial agar terhindar dari pencurian akun dan OTP.',
    mechanic: 'Inspeksi kotak masuk',
    accentGradient: 'bg-blue-600',
    accentBadge: 'bg-blue-100 text-blue-900 border-blue-900/20',
    guideSteps: [
      'Baca simulasi email atau chat yang muncul di jendela pesan.',
      'Klik bagian yang terasa ganjil (alamat pengirim, isi pesan, atau tautan) untuk menemukan bukti.',
      'Tentukan keputusan yang tepat: tandai aman atau laporkan sebagai phishing.',
      'Selesaikan seluruh kasus di Level 1 sampai Level 3 untuk mengumpulkan semua badge.'
    ],
    levels: [
      {
        level: 1,
        title: 'Phishing Dasar',
        description: 'Kenali domain typo yang jelas dan modus hadiah palsu.'
      },
      {
        level: 2,
        title: 'Rekayasa Sosial',
        description: 'Hadapi modus kurir file APK, bank palsu, dan permintaan OTP.'
      },
      {
        level: 3,
        title: 'Spear Phishing & Timer',
        description: 'Deteksi penyamaran domain halus di bawah batas waktu 30 detik.'
      }
    ],
    badges: [
      {
        id: 'cs_rookie',
        title: 'Waspada Link',
        description: 'Menyelesaikan Level 1 CyberShield.',
        icon: '🔍'
      },
      {
        id: 'cs_otp',
        title: 'Anti-OTP Scam',
        description: 'Menyelesaikan Level 2 CyberShield.',
        icon: '🔐'
      },
      {
        id: 'cs_guardian',
        title: 'Cyber Guardian',
        description: 'Menamatkan semua level CyberShield.',
        icon: '🛡️'
      }
    ],
    defaultLeaderboard: [
      { name: 'SecOps_Bot', score: 850, updatedAt: '2026-12-01' },
      { name: 'Raka_Net', score: 680, updatedAt: '2026-12-02' },
      { name: 'NadiaCyber', score: 520, updatedAt: '2026-12-03' }
    ]
  },
  {
    id: 'ecosort',
    title: 'EcoSort Rush',
    subtitle: 'Simulasi pilah sampah dan daur ulang',
    category: 'Lingkungan',
    seriousGoal:
      'Mengajarkan pemilahan sampah Organik, Anorganik daur ulang, Limbah B3 berbahaya, dan Residu secara cepat dan akurat.',
    mechanic: 'Konveyor arcade',
    accentGradient: 'bg-emerald-600',
    accentBadge: 'bg-emerald-100 text-emerald-900 border-emerald-900/20',
    guideSteps: [
      'Amati jenis sampah yang meluncur di atas sabuk konveyor.',
      'Klik tong sampah yang sesuai atau tekan angka 1 sampai 4 di keyboard.',
      'Jaga jawaban benar beruntun untuk menambah bonus poin combo.',
      'Pilah sampah sebelum melewati garis batas merah agar nyawa tidak berkurang.'
    ],
    levels: [
      {
        level: 1,
        title: 'Pilah Dasar',
        description: 'Pisahkan sampah Organik dan Anorganik dengan tempo santai.'
      },
      {
        level: 2,
        title: 'Waspada Limbah B3',
        description: 'Tambahan kategori B3 untuk baterai, obat, dan elektronik rusak.'
      },
      {
        level: 3,
        title: 'Master Zero Waste',
        description: 'Hati-hati sampah menjebak kategori Residu dengan tempo cepat.'
      }
    ],
    badges: [
      {
        id: 'eco_starter',
        title: 'Pilah Pemula',
        description: 'Menyelesaikan Level 1 EcoSort Rush.',
        icon: '🌱'
      },
      {
        id: 'eco_b3',
        title: 'Penjaga B3',
        description: 'Menyelesaikan Level 2 EcoSort Rush.',
        icon: '♻️'
      },
      {
        id: 'eco_hero',
        title: 'Zero Waste Hero',
        description: 'Menamatkan semua level EcoSort Rush.',
        icon: '🌍'
      }
    ],
    defaultLeaderboard: [
      { name: 'GreenBot', score: 900, updatedAt: '2026-12-01' },
      { name: 'SariEco', score: 710, updatedAt: '2026-12-02' },
      { name: 'BimaRecycle', score: 540, updatedAt: '2026-12-03' }
    ]
  },
  {
    id: 'algopath',
    title: 'AlgoPath',
    subtitle: 'Puzzle logika dan dasar algoritma',
    category: 'Pemrograman',
    seriousGoal:
      'Melatih berpikir komputasional melalui susunan perintah berurutan (sequence), perulangan (loop), dan sensor kondisi (conditional).',
    mechanic: 'Blok kode grid',
    accentGradient: 'bg-violet-600',
    accentBadge: 'bg-violet-100 text-violet-900 border-violet-900/20',
    guideSteps: [
      'Susun blok instruksi (Maju, Belok Kiri, Belok Kanan, Repeat, atau Jika Tembok) di panel algoritma.',
      'Tekan tombol Jalankan robot untuk melihat robot bergerak mengikuti programmu.',
      'Arahkan robot hingga menyentuh bendera hijau tanpa menabrak tembok.',
      'Pakai blok sehemat mungkin agar memperoleh 3 bintang.'
    ],
    levels: [
      {
        level: 1,
        title: 'Sekuens Dasar',
        description: 'Navigasi arena grid menggunakan urutan perintah dasar.'
      },
      {
        level: 2,
        title: 'Efisiensi Loop',
        description: 'Slot blok dibatasi sehingga kamu perlu memakai blok Repeat.'
      },
      {
        level: 3,
        title: 'Logika Kondisional',
        description: 'Gunakan sensor tembok agar robot berbelok otomatis di lorong.'
      }
    ],
    badges: [
      {
        id: 'algo_seq',
        title: 'Logic Starter',
        description: 'Menyelesaikan Level 1 AlgoPath.',
        icon: '🧩'
      },
      {
        id: 'algo_loop',
        title: 'Loop Master',
        description: 'Menyelesaikan Level 2 AlgoPath.',
        icon: '🔁'
      },
      {
        id: 'algo_arch',
        title: 'Algorithm Architect',
        description: 'Menamatkan semua level AlgoPath.',
        icon: '🤖'
      }
    ],
    defaultLeaderboard: [
      { name: 'Turing_AI', score: 880, updatedAt: '2026-12-01' },
      { name: 'DinaDev', score: 740, updatedAt: '2026-12-02' },
      { name: 'BagasCode', score: 590, updatedAt: '2026-12-03' }
    ]
  },
  {
    id: 'finsmart',
    title: 'FinSmart',
    subtitle: 'Simulasi manajemen keuangan mahasiswa',
    category: 'Finansial',
    seriousGoal:
      'Melatih pengelolaan arus kas bulanan, prioritas kebutuhan dibanding keinginan, dana darurat, dan menghindari jebakan utang konsumtif.',
    mechanic: 'Simulasi anggaran',
    accentGradient: 'bg-amber-500',
    accentBadge: 'bg-amber-100 text-amber-900 border-amber-900/20',
    guideSteps: [
      'Bagi pemasukan bulanan ke pos Kebutuhan Pokok, Tabungan, dan Dompet Tunai.',
      'Setiap minggu akan muncul godaan belanja, biaya darurat, atau peluang pemasukan.',
      'Pilih tindakan keuangan yang bijak sambil menjaga kesejahteraan tetap sehat.',
      'Capai target tabungan akhir bulan dengan saldo positif dan utang Rp 0.'
    ],
    levels: [
      {
        level: 1,
        title: 'Budgeting Dasar',
        description: 'Atur anggaran standar selama 4 minggu hingga saldo akhir aman.'
      },
      {
        level: 2,
        title: 'Jebakan Paylater',
        description: 'Hadapi flash sale Paylater, kerusakan laptop, dan proyek freelance.'
      },
      {
        level: 3,
        title: 'Krisis & Inflasi',
        description: 'Waspadai investasi bodong dan kenaikan harga di target tabungan tinggi.'
      }
    ],
    badges: [
      {
        id: 'fin_budget',
        title: 'Anti-Impulsif',
        description: 'Menyelesaikan Level 1 FinSmart.',
        icon: '💰'
      },
      {
        id: 'fin_emergency',
        title: 'Dana Darurat Siaga',
        description: 'Menyelesaikan Level 2 FinSmart.',
        icon: '🏦'
      },
      {
        id: 'fin_cfo',
        title: 'CFO Mahasiswa',
        description: 'Menamatkan semua level FinSmart.',
        icon: '📈'
      }
    ],
    defaultLeaderboard: [
      { name: 'WarrenBot', score: 860, updatedAt: '2026-12-01' },
      { name: 'FajarFin', score: 700, updatedAt: '2026-12-02' },
      { name: 'MayaSave', score: 560, updatedAt: '2026-12-03' }
    ]
  },
  {
    id: 'nutribalance',
    title: 'NutriBalance',
    subtitle: 'Racik piring gizi seimbang',
    category: 'Kesehatan',
    seriousGoal:
      'Mengajarkan komposisi gizi seimbang ala Isi Piringku (karbohidrat, protein, sayur/buah) serta pengendalian batas gula dan kalori.',
    mechanic: 'Racik piring gizi',
    accentGradient: 'bg-rose-500',
    accentBadge: 'bg-rose-100 text-rose-900 border-rose-900/20',
    guideSteps: [
      'Cek target kalori, karbohidrat, protein, serat, dan batas gula pada misi level.',
      'Tambahkan makanan dan minuman dari katalog ke atas piring sajian.',
      'Perhatikan ilustrasi piring dan bar nutrisi yang berubah secara langsung.',
      'Klik Sajikan menu ketika seluruh indikator gizi sudah berada di zona hijau.'
    ],
    levels: [
      {
        level: 1,
        title: 'Isi Piringku Dasar',
        description: 'Susun satu porsi makan siang seimbang untuk aktivitas normal.'
      },
      {
        level: 2,
        title: 'Atlet & Rendah Gula',
        description: 'Penuhi target protein tinggi dengan batas gula harian sangat ketat.'
      },
      {
        level: 3,
        title: 'Menu Seharian Hemat',
        description: 'Rancang menu pagi sampai malam dengan anggaran maksimal Rp 70.000.'
      }
    ],
    badges: [
      {
        id: 'nutri_plate',
        title: 'Piring Seimbang',
        description: 'Menyelesaikan Level 1 NutriBalance.',
        icon: '🥗'
      },
      {
        id: 'nutri_sugar',
        title: 'Low Sugar Pro',
        description: 'Menyelesaikan Level 2 NutriBalance.',
        icon: '💧'
      },
      {
        id: 'nutri_master',
        title: 'Ahli Gizi Muda',
        description: 'Menamatkan semua level NutriBalance.',
        icon: '🏅'
      }
    ],
    defaultLeaderboard: [
      { name: 'ChefSehat', score: 870, updatedAt: '2026-12-01' },
      { name: 'LarasFit', score: 690, updatedAt: '2026-12-02' },
      { name: 'AdiNutri', score: 530, updatedAt: '2026-12-03' }
    ]
  }
];

export const GAMES_MAP: Record<GameId, GameMetadata> = GAMES_CATALOG.reduce(
  (acc, game) => {
    acc[game.id] = game;
    return acc;
  },
  {} as Record<GameId, GameMetadata>
);
