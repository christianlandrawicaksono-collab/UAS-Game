import type { GameId, GameMetadata } from '../types/game';

export const GAMES_CATALOG: GameMetadata[] = [
  {
    id: 'cybershield',
    title: 'CyberShield',
    subtitle: 'Detektif Phishing & Keamanan Digital',
    category: 'Keamanan Siber',
    seriousGoal:
      'Melatih kemampuan mengenali email/pesan phishing, domain palsu, dan teknik social engineering agar terhindar dari pencurian akun dan OTP.',
    mechanic: 'Inspector Skenario & Analisis Pesan',
    accentGradient: 'from-cyan-500 to-blue-600',
    accentBadge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    guideSteps: [
      'Baca email atau pesan simulasi yang muncul di layar dengan teliti.',
      'Klik/tandai petunjuk mencurigakan (alamat pengirim, URL, atau permintaan OTP/data sensitif).',
      'Pilih tindakan yang paling tepat: Aman, Laporkan Phishing, atau Blokir Pengirim.',
      'Raih skor minimal di setiap level untuk membuka level berikutnya (Level 1 sampai 3).'
    ],
    levels: [
      {
        level: 1,
        title: 'Phishing Dasar',
        description: 'Identifikasi domain typo yang jelas dan penipuan hadiah palsu.'
      },
      {
        level: 2,
        title: 'Social Engineering',
        description: 'Hadapi modus kurir, bank, dan admin kampus yang mendesak meminta OTP.'
      },
      {
        level: 3,
        title: 'Spear Phishing & Timer',
        description: 'Deteksi penyamaran domain halus dalam skenario kerja di bawah batas waktu.'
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
    subtitle: 'Simulasi Pilah Sampah & Ekonomi Sirkular',
    category: 'Lingkungan & Keberlanjutan',
    seriousGoal:
      'Mengajarkan klasifikasi sampah Organik, Anorganik/Daur Ulang, B3 (Bahan Berbahaya & Beracun), dan Residu secara tepat.',
    mechanic: 'Arcade Conveyor Sorter',
    accentGradient: 'from-emerald-500 to-teal-600',
    accentBadge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    guideSteps: [
      'Amati item sampah yang bergerak di jalur konveyor.',
      'Pilih atau arahkan item ke tong sampah yang sesuai (Organik, Anorganik, B3, atau Residu).',
      'Jaga combo benar berturut-turut untuk bonus poin berlipat.',
      'Hindari terlalu banyak kesalahan agar level tidak gagal.'
    ],
    levels: [
      {
        level: 1,
        title: 'Pilah Dasar',
        description: 'Pisahkan sampah Organik dan Anorganik dengan kecepatan santai.'
      },
      {
        level: 2,
        title: 'Waspada Limbah B3',
        description: 'Tambahan kategori B3 (baterai, obat, elektronik) dengan konveyor lebih cepat.'
      },
      {
        level: 3,
        title: 'Master Zero Waste',
        description: 'Item menjebak kategori Residu (kardus berminyak, popok) dan tempo cepat.'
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
    subtitle: 'Puzzle Logika & Dasar Pemrograman',
    category: 'Berpikir Komputasional',
    seriousGoal:
      'Melatih pemahaman konsep dasar algoritma: urutan instruksi (sequence), perulangan (loop), dan kondisi percabangan (conditional).',
    mechanic: 'Grid Block Coding Puzzle',
    accentGradient: 'from-violet-500 to-purple-600',
    accentBadge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    guideSteps: [
      'Susun blok instruksi (Maju, Belok Kiri, Belok Kanan, Repeat, atau If) pada panel program.',
      'Tekan tombol Jalankan untuk mengeksekusi perintah robot langkah demi langkah.',
      'Arahkan robot mencapai target bendera tanpa menabrak tembok/rintangan.',
      'Gunakan blok sesedikit mungkin untuk meraih 3 bintang.'
    ],
    levels: [
      {
        level: 1,
        title: 'Sekuens Dasar',
        description: 'Navigasi grid menggunakan urutan perintah dasar.'
      },
      {
        level: 2,
        title: 'Efisiensi Loop',
        description: 'Slot instruksi dibatasi—gunakan blok Repeat untuk menghemat langkah.'
      },
      {
        level: 3,
        title: 'Logika Kondisional',
        description: 'Manfaatkan blok kondisi If untuk melewati jalur berpola & gerbang kunci.'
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
    subtitle: 'Simulasi Manajemen Keuangan Mahasiswa',
    category: 'Literasi Finansial',
    seriousGoal:
      'Melatih pengelolaan arus kas, prioritas kebutuhan vs keinginan, pembangunan dana darurat, dan menghindari jebakan utang konsumtif.',
    mechanic: 'Turn-based Resource Simulation',
    accentGradient: 'from-amber-500 to-orange-600',
    accentBadge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    guideSteps: [
      'Di awal bulan, alokasikan pemasukan ke pos Kebutuhan Pokok, Dana Darurat/Tabungan, dan Keinginan.',
      'Setiap minggu akan muncul peristiwa tak terduga atau godaan diskon.',
      'Ambil keputusan finansial bijak agar kebutuhan terpenuhi dan saldo tidak minus.',
      'Capai target tabungan & skor kesehatan finansial di akhir simulasi.'
    ],
    levels: [
      {
        level: 1,
        title: 'Budgeting Dasar',
        description: 'Atur uang bulanan standar selama 4 minggu dengan saldo akhir positif.'
      },
      {
        level: 2,
        title: 'Jebakan Paylater',
        description: 'Hadapi godaan flash sale, cicilan paylater, dan pengeluaran mendadak.'
      },
      {
        level: 3,
        title: 'Krisis & Inflasi',
        description: 'Kejar target tabungan tinggi di tengah kenaikan harga dan event darurat.'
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
    subtitle: 'Racik Gizi Seimbang (Isi Piringku)',
    category: 'Kesehatan & Nutrisi',
    seriousGoal:
      'Mengajarkan komposisi gizi seimbang (karbohidrat, protein, serat/vitamin) serta pengendalian batas gula dan kalori harian.',
    mechanic: 'Meal Crafting & Nutrient Balancing',
    accentGradient: 'from-rose-500 to-pink-600',
    accentBadge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    guideSteps: [
      'Perhatikan profil kebutuhan nutrisi dan batas maksimal gula/kalori pada misi.',
      'Pilih menu makanan dan minuman untuk dimasukkan ke piring sajian.',
      'Pantau bar indikator Karbohidrat, Protein, Serat, dan Gula secara real-time.',
      'Sajikan menu ketika seluruh target nutrisi berada di zona ideal.'
    ],
    levels: [
      {
        level: 1,
        title: 'Isi Piringku Dasar',
        description: 'Susun 1 porsi makan siang seimbang untuk aktivitas harian normal.'
      },
      {
        level: 2,
        title: 'Kebutuhan Khusus',
        description: 'Penuhi target protein tinggi atlet atau kontrol gula ketat rendah kalori.'
      },
      {
        level: 3,
        title: 'Menu Seharian Penuh',
        description: 'Rancang menu pagi-malam dengan batas anggaran dan godaan junk food.'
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
