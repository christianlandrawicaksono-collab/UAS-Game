import type { LevelNumber } from '../../types/game';

export type FoodCategory = 'karbo' | 'protein' | 'sayur_buah' | 'minuman_snack';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  category: FoodCategory;
  calories: number;
  carbs: number;
  protein: number;
  fiber: number;
  sugar: number;
  cost: number;
  note: string;
}

export interface NutriLevelConfig {
  level: LevelNumber;
  title: string;
  profileLabel: string;
  description: string;
  minCalories: number;
  maxCalories: number;
  minCarbs: number;
  maxCarbs: number;
  minProtein: number;
  minFiber: number;
  maxSugar: number;
  maxBudget?: number;
  eduTip: string;
}

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  karbo: 'Karbohidrat',
  protein: 'Protein',
  sayur_buah: 'Sayur & Buah',
  minuman_snack: 'Minuman & Camilan'
};

export const FOOD_ITEMS: FoodItem[] = [
  // KARBOHIDRAT
  {
    id: 'nasi_putih',
    name: 'Nasi Putih (1 porsi)',
    emoji: '🍚',
    category: 'karbo',
    calories: 200,
    carbs: 44,
    protein: 4,
    fiber: 1,
    sugar: 0,
    cost: 6000,
    note: 'Sumber energi cepat, padukan dengan sayur tinggi serat.'
  },
  {
    id: 'nasi_merah',
    name: 'Nasi Merah (1 porsi)',
    emoji: '🌾',
    category: 'karbo',
    calories: 170,
    carbs: 36,
    protein: 4,
    fiber: 3,
    sugar: 0,
    cost: 8000,
    note: 'Karbohidrat kompleks dengan indeks glikemik lebih rendah.'
  },
  {
    id: 'kentang_rebus',
    name: 'Kentang Rebus',
    emoji: '🥔',
    category: 'karbo',
    calories: 130,
    carbs: 30,
    protein: 3,
    fiber: 3,
    sugar: 1,
    cost: 7000,
    note: 'Karbohidrat mengenyangkan dengan kalori moderat.'
  },
  {
    id: 'roti_gandum',
    name: 'Roti Gandum (2 lbr)',
    emoji: '🍞',
    category: 'karbo',
    calories: 160,
    carbs: 28,
    protein: 6,
    fiber: 4,
    sugar: 2,
    cost: 8000,
    note: 'Kaya serat pangan untuk sarapan praktis.'
  },
  {
    id: 'mie_instan',
    name: 'Mie Instan',
    emoji: '🍜',
    category: 'karbo',
    calories: 380,
    carbs: 54,
    protein: 7,
    fiber: 1,
    sugar: 4,
    cost: 5000,
    note: 'Kalori dan natrium tinggi namun miskin serat & mikronutrien.'
  },

  // PROTEIN
  {
    id: 'dada_ayam',
    name: 'Dada Ayam Panggang',
    emoji: '🍗',
    category: 'protein',
    calories: 165,
    carbs: 0,
    protein: 31,
    fiber: 0,
    sugar: 0,
    cost: 14000,
    note: 'Protein hewani tinggi dan sangat rendah lemak.'
  },
  {
    id: 'ikan_kembung',
    name: 'Ikan Kembung Bakar',
    emoji: '🐟',
    category: 'protein',
    calories: 180,
    carbs: 0,
    protein: 24,
    fiber: 0,
    sugar: 0,
    cost: 13000,
    note: 'Kaya protein dan asam lemak Omega-3 baik untuk otak.'
  },
  {
    id: 'telur_rebus',
    name: 'Telur Rebus (2 btr)',
    emoji: '🥚',
    category: 'protein',
    calories: 140,
    carbs: 1,
    protein: 12,
    fiber: 0,
    sugar: 0,
    cost: 7000,
    note: 'Protein ekonomis dengan asam amino lengkap.'
  },
  {
    id: 'tempe_tahu',
    name: 'Tempe & Tahu Kukus',
    emoji: '🫘',
    category: 'protein',
    calories: 120,
    carbs: 8,
    protein: 12,
    fiber: 4,
    sugar: 0,
    cost: 5000,
    note: 'Protein nabati murah sekaligus menyumbang serat.'
  },
  {
    id: 'ayam_crispy',
    name: 'Ayam Tepung Crispy',
    emoji: '🍤',
    category: 'protein',
    calories: 310,
    carbs: 18,
    protein: 16,
    fiber: 0,
    sugar: 1,
    cost: 15000,
    note: 'Balutan tepung goreng meningkatkan kalori lemak jenuh secara drastis.'
  },

  // SAYUR & BUAH
  {
    id: 'sayur_bayam',
    name: 'Sayur Bayam & Jagung',
    emoji: '🥬',
    category: 'sayur_buah',
    calories: 55,
    carbs: 9,
    protein: 3,
    fiber: 5,
    sugar: 2,
    cost: 6000,
    note: 'Sumber zat besi, vitamin, dan serat harian.'
  },
  {
    id: 'tumis_brokoli',
    name: 'Tumis Brokoli Wortel',
    emoji: '🥦',
    category: 'sayur_buah',
    calories: 70,
    carbs: 10,
    protein: 4,
    fiber: 6,
    sugar: 2,
    cost: 8000,
    note: 'Tinggi serat, vitamin C, dan antioksidan.'
  },
  {
    id: 'pecel_lalapan',
    name: 'Salad / Lalapan Segar',
    emoji: '🥗',
    category: 'sayur_buah',
    calories: 85,
    carbs: 11,
    protein: 4,
    fiber: 6,
    sugar: 2,
    cost: 7000,
    note: 'Mengisi separuh piring sesuai pedoman Isi Piringku.'
  },
  {
    id: 'buah_pisang',
    name: 'Pisang & Pepaya Potong',
    emoji: '🍌',
    category: 'sayur_buah',
    calories: 95,
    carbs: 23,
    protein: 1,
    fiber: 4,
    sugar: 10,
    cost: 6000,
    note: 'Vitamin dan serat alami; perhatikan porsi gula buah jika diet ketat.'
  },

  // MINUMAN & CAMILAN
  {
    id: 'air_putih',
    name: 'Air Putih (500ml)',
    emoji: '💧',
    category: 'minuman_snack',
    calories: 0,
    carbs: 0,
    protein: 0,
    fiber: 0,
    sugar: 0,
    cost: 2000,
    note: 'Hidrasi optimal 0 kalori dan 0 gula.'
  },
  {
    id: 'teh_tawar',
    name: 'Teh Tawar Hangat',
    emoji: '🍵',
    category: 'minuman_snack',
    calories: 5,
    carbs: 1,
    protein: 0,
    fiber: 0,
    sugar: 0,
    cost: 3000,
    note: 'Alternatif minuman beraroma tanpa tambahan gula.'
  },
  {
    id: 'edamame',
    name: 'Kacang Rebus / Edamame',
    emoji: '🫛',
    category: 'minuman_snack',
    calories: 110,
    carbs: 9,
    protein: 9,
    fiber: 5,
    sugar: 1,
    cost: 7000,
    note: 'Camilan sehat tinggi protein dan serat.'
  },
  {
    id: 'boba_tea',
    name: 'Boba Milk Tea',
    emoji: '🧋',
    category: 'minuman_snack',
    calories: 340,
    carbs: 58,
    protein: 2,
    fiber: 0,
    sugar: 38,
    cost: 22000,
    note: 'Mengandung gula tambahan sangat tinggi dalam satu gelas!'
  },
  {
    id: 'soda_manis',
    name: 'Minuman Soda Kaleng',
    emoji: '🥤',
    category: 'minuman_snack',
    calories: 150,
    carbs: 39,
    protein: 0,
    fiber: 0,
    sugar: 36,
    cost: 8000,
    note: 'Kalori cair penuh gula tanpa nilai gizi mengenyangkan.'
  },
  {
    id: 'donat_coklat',
    name: 'Donat Glaze Coklat',
    emoji: '🍩',
    category: 'minuman_snack',
    calories: 280,
    carbs: 34,
    protein: 3,
    fiber: 1,
    sugar: 20,
    cost: 10000,
    note: 'Tinggi gula sederhana dan tepung olahan.'
  }
];

export const NUTRI_LEVELS: Record<LevelNumber, NutriLevelConfig> = {
  1: {
    level: 1,
    title: 'Isi Piringku Dasar',
    profileLabel: '1 Porsi Makan Siang Mahasiswa Aktif',
    description:
      'Susun 1 porsi makan siang seimbang: cukup karbohidrat, protein, sayur/serat, dan hindari minuman tinggi gula.',
    minCalories: 450,
    maxCalories: 700,
    minCarbs: 40,
    maxCarbs: 85,
    minProtein: 22,
    minFiber: 7,
    maxSugar: 15,
    eduTip:
      'Pedoman Isi Piringku menganjurkan 1/3 makanan pokok, 1/3 sayuran, serta 1/3 lauk pauk dan buah-buahan.'
  },
  2: {
    level: 2,
    title: 'Kebutuhan Khusus (Atlet & Low Sugar)',
    profileLabel: 'Atlet Kampus Kontrol Gula Darah',
    description:
      'Target lebih ketat: protein tinggi untuk pemulihan otot (≥ 42g), serat cukup, dan batas gula sangat rendah (≤ 10g).',
    minCalories: 500,
    maxCalories: 780,
    minCarbs: 45,
    maxCarbs: 85,
    minProtein: 42,
    minFiber: 9,
    maxSugar: 10,
    eduTip:
      'Mengombinasikan protein hewani (ayam/ikan) dengan protein nabati (tempe/edamame) membantu mengejar target protein tanpa melonjakkan gula.'
  },
  3: {
    level: 3,
    title: 'Menu Seharian Penuh & Hemat',
    profileLabel: 'Rencana Makan Pagi–Malam (Maks Rp 70.000)',
    description:
      'Rancang menu seharian penuh (bisa tambah porsi ganda dengan tombol +) yang memenuhi gizi harian sekaligus hemat di bawah Rp 70.000!',
    minCalories: 1200,
    maxCalories: 1750,
    minCarbs: 120,
    maxCarbs: 210,
    minProtein: 65,
    minFiber: 18,
    maxSugar: 25,
    maxBudget: 70000,
    eduTip:
      'Makanan bergizi tidak harus mahal—tempe, telur, bayam, dan air putih memberi nutrisi tinggi dengan biaya jauh lebih hemat daripada fast food & boba.'
  }
};
