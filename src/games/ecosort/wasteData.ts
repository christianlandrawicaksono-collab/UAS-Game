import type { LevelNumber } from '../../types/game';

export type WasteCategory = 'organik' | 'anorganik' | 'b3' | 'residu';

export interface BinConfig {
  id: WasteCategory;
  label: string;
  shortHint: string;
  shortcut: string;
  colorClass: string;
  borderClass: string;
  bgSoftClass: string;
  icon: string;
}

export interface WasteItemDef {
  id: string;
  name: string;
  emoji: string;
  category: WasteCategory;
  minLevel: LevelNumber;
  reason: string;
}

export interface EcoLevelConfig {
  level: LevelNumber;
  title: string;
  targetItems: number;
  speedPercentPerSec: number; // % of conveyor width per second
  categories: WasteCategory[];
  description: string;
}

export const BIN_CONFIGS: Record<WasteCategory, BinConfig> = {
  organik: {
    id: 'organik',
    label: 'Organik',
    shortHint: 'Mudah terurai / kompos',
    shortcut: '1',
    colorClass: 'from-emerald-500 to-green-600',
    borderClass: 'border-emerald-500/50 hover:border-emerald-400',
    bgSoftClass: 'bg-emerald-500/15 text-emerald-300',
    icon: '🌿'
  },
  anorganik: {
    id: 'anorganik',
    label: 'Anorganik',
    shortHint: 'Bersih & bisa didaur ulang',
    shortcut: '2',
    colorClass: 'from-sky-500 to-blue-600',
    borderClass: 'border-sky-500/50 hover:border-sky-400',
    bgSoftClass: 'bg-sky-500/15 text-sky-300',
    icon: '♻️'
  },
  b3: {
    id: 'b3',
    label: 'Limbah B3',
    shortHint: 'Beracun / elektronik / kimia',
    shortcut: '3',
    colorClass: 'from-rose-500 to-red-600',
    borderClass: 'border-rose-500/50 hover:border-rose-400',
    bgSoftClass: 'bg-rose-500/15 text-rose-300',
    icon: '☣️'
  },
  residu: {
    id: 'residu',
    label: 'Residu',
    shortHint: 'Terkontaminasi / sulit didaur ulang',
    shortcut: '4',
    colorClass: 'from-slate-500 to-zinc-600',
    borderClass: 'border-slate-500/50 hover:border-slate-400',
    bgSoftClass: 'bg-slate-500/20 text-slate-300',
    icon: '🗑️'
  }
};

export const ECO_LEVELS: Record<LevelNumber, EcoLevelConfig> = {
  1: {
    level: 1,
    title: 'Pilah Dasar',
    targetItems: 10,
    speedPercentPerSec: 13,
    categories: ['organik', 'anorganik'],
    description:
      'Pisahkan sampah Organik (kompos) dan Anorganik (daur ulang bersih) sebelum jatuh dari konveyor.'
  },
  2: {
    level: 2,
    title: 'Waspada Limbah B3',
    targetItems: 12,
    speedPercentPerSec: 17,
    categories: ['organik', 'anorganik', 'b3'],
    description:
      'Kategori Limbah B3 masuk! Pisahkan baterai, obat, dan elektronik rusak dari sampah biasa.'
  },
  3: {
    level: 3,
    title: 'Master Zero Waste',
    targetItems: 15,
    speedPercentPerSec: 21,
    categories: ['organik', 'anorganik', 'b3', 'residu'],
    description:
      'Hati-hati item menjebak! Sampah kotor/terkontaminasi tidak bisa didaur ulang dan masuk tong Residu.'
  }
};

export const WASTE_ITEMS: WasteItemDef[] = [
  // ORGANIK
  {
    id: 'banana',
    name: 'Kulit Pisang',
    emoji: '🍌',
    category: 'organik',
    minLevel: 1,
    reason: 'Sisa buah mudah terurai secara alami menjadi kompos.'
  },
  {
    id: 'leaf',
    name: 'Daun Kering',
    emoji: '🍂',
    category: 'organik',
    minLevel: 1,
    reason: 'Sampah kebun berbahan hayati yang sangat baik untuk kompos.'
  },
  {
    id: 'veggie',
    name: 'Sisa Sayuran',
    emoji: '🥬',
    category: 'organik',
    minLevel: 1,
    reason: 'Sisa dapur nabati dapat diolah melalui biopori atau maggot.'
  },
  {
    id: 'coffee',
    name: 'Ampas Kopi',
    emoji: '☕',
    category: 'organik',
    minLevel: 1,
    reason: 'Ampas kopi kaya nitrogen untuk pupuk organik tanaman.'
  },
  {
    id: 'fishbone',
    name: 'Tulang Ikan',
    emoji: '🐟',
    category: 'organik',
    minLevel: 1,
    reason: 'Sisa makanan hewani tergolong sampah organik basah.'
  },

  // ANORGANIK / DAUR ULANG
  {
    id: 'bottle',
    name: 'Botol Plastik PET',
    emoji: '🧴',
    category: 'anorganik',
    minLevel: 1,
    reason: 'Botol plastik bersih bernilai tinggi untuk didaur ulang.'
  },
  {
    id: 'can',
    name: 'Kaleng Minuman',
    emoji: '🥫',
    category: 'anorganik',
    minLevel: 1,
    reason: 'Aluminium kaleng bisa dilebur dan didaur ulang berulang kali.'
  },
  {
    id: 'cardboard',
    name: 'Kardus Bersih',
    emoji: '📦',
    category: 'anorganik',
    minLevel: 1,
    reason: 'Kardus kering dan bersih dapat diolah kembali menjadi kertas baru.'
  },
  {
    id: 'newspaper',
    name: 'Koran Bekas',
    emoji: '📰',
    category: 'anorganik',
    minLevel: 1,
    reason: 'Kertas kering bebas minyak termasuk anorganik daur ulang.'
  },
  {
    id: 'glass',
    name: 'Botol Kaca Bersih',
    emoji: '🍾',
    category: 'anorganik',
    minLevel: 1,
    reason: 'Kaca utuh maupun bersih dapat didaur ulang menjadi botol baru.'
  },

  // LIMBAH B3 (MIN LEVEL 2)
  {
    id: 'battery',
    name: 'Baterai Bekas',
    emoji: '🔋',
    category: 'b3',
    minLevel: 2,
    reason: 'Baterai mengandung logam berat beracun yang mencemari tanah & air.'
  },
  {
    id: 'bulb',
    name: 'Lampu Neon CFL',
    emoji: '💡',
    category: 'b3',
    minLevel: 2,
    reason: 'Lampu neon mengandung uap merkuri berbahaya (Limbah B3).'
  },
  {
    id: 'medicine',
    name: 'Obat Kadaluarsa',
    emoji: '💊',
    category: 'b3',
    minLevel: 2,
    reason: 'Sisa obat kimia tidak boleh dibuang sembarangan agar tidak mencemari air.'
  },
  {
    id: 'spray',
    name: 'Kaleng Aerosol / Cat',
    emoji: '🧯',
    category: 'b3',
    minLevel: 2,
    reason: 'Wadah bertekanan dan bahan kimia cat mudah meledak & beracun.'
  },
  {
    id: 'ewaste',
    name: 'Charger Rusak (E-Waste)',
    emoji: '🔌',
    category: 'b3',
    minLevel: 2,
    reason: 'Limbah elektronik mengandung timbal dan komponen berbahaya.'
  },

  // RESIDU MENJEBAK (MIN LEVEL 3)
  {
    id: 'greasy_box',
    name: 'Kotak Pizza Berminyak',
    emoji: '🍕',
    category: 'residu',
    minLevel: 3,
    reason: 'Kardus yang terkena minyak/lemak tidak bisa didaur ulang menjadi bubur kertas!'
  },
  {
    id: 'tissue',
    name: 'Tisu Bekas Pakai',
    emoji: '🧻',
    category: 'residu',
    minLevel: 3,
    reason: 'Tisu bekas berserat terlalu pendek dan kotor sehingga masuk Residu.'
  },
  {
    id: 'diaper',
    name: 'Popok Sekali Pakai',
    emoji: '🧷',
    category: 'residu',
    minLevel: 3,
    reason: 'Mengandung gel penyerap sintetis & kotoran, tidak bisa dikompos atau didaur ulang.'
  },
  {
    id: 'styrofoam',
    name: 'Styrofoam Kotor Sisa Kuah',
    emoji: '🥡',
    category: 'residu',
    minLevel: 3,
    reason: 'Styrofoam terkontaminasi makanan sangat sulit dan tidak ekonomis didaur ulang.'
  },
  {
    id: 'toothbrush',
    name: 'Sikat Gigi Bekas',
    emoji: '🪥',
    category: 'residu',
    minLevel: 3,
    reason: 'Campuran plastik keras & bulu nilon sulit dipisahkan di fasilitas daur ulang umum.'
  }
];
