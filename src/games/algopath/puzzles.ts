import type { LevelNumber } from '../../types/game';

export type Direction = 'N' | 'E' | 'S' | 'W';

export type SimpleCommandType =
  | 'MOVE'
  | 'LEFT'
  | 'RIGHT'
  | 'IF_WALL_RIGHT'
  | 'IF_WALL_LEFT';

export type ProgramBlock =
  | {
      id: string;
      type: SimpleCommandType;
    }
  | {
      id: string;
      type: 'REPEAT';
      count: number;
      children: SimpleCommandType[];
    };

export interface Coord {
  r: number;
  c: number;
}

export interface AlgoPuzzle {
  id: string;
  level: LevelNumber;
  stageLabel: string;
  title: string;
  concept: string;
  description: string;
  hint: string;
  rows: number;
  cols: number;
  start: Coord;
  startDir: Direction;
  goal: Coord;
  walls: Coord[];
  allowedCommands: (SimpleCommandType | 'REPEAT')[];
  maxBlocks: number;
  optimalBlocks: number;
}

export const COMMAND_META: Record<
  SimpleCommandType | 'REPEAT',
  { label: string; short: string; color: string; desc: string }
> = {
  MOVE: {
    label: 'Maju 1 Langkah',
    short: 'Maju',
    color: 'bg-sky-600/20 border-sky-500/50 text-sky-200',
    desc: 'Gerakkan robot 1 petak ke depan.'
  },
  LEFT: {
    label: 'Belok Kiri',
    short: 'Kiri',
    color: 'bg-amber-600/20 border-amber-500/50 text-amber-200',
    desc: 'Putar arah robot 90° ke kiri.'
  },
  RIGHT: {
    label: 'Belok Kanan',
    short: 'Kanan',
    color: 'bg-orange-600/20 border-orange-500/50 text-orange-200',
    desc: 'Putar arah robot 90° ke kanan.'
  },
  REPEAT: {
    label: 'Repeat (Ulangi)',
    short: 'Loop',
    color: 'bg-violet-600/25 border-violet-500/60 text-violet-200',
    desc: 'Ulangi blok di dalamnya sebanyak N kali.'
  },
  IF_WALL_RIGHT: {
    label: 'Jika Tembok → Kanan',
    short: 'If Tembok ↻',
    color: 'bg-emerald-600/20 border-emerald-500/50 text-emerald-200',
    desc: 'Jika petak tepat di depan adalah tembok, belok kanan.'
  },
  IF_WALL_LEFT: {
    label: 'Jika Tembok → Kiri',
    short: 'If Tembok ↺',
    color: 'bg-teal-600/20 border-teal-500/50 text-teal-200',
    desc: 'Jika petak tepat di depan adalah tembok, belok kiri.'
  }
};

export const ALGO_PUZZLES: AlgoPuzzle[] = [
  // ================= LEVEL 1: SEKUENS DASAR =================
  {
    id: 'algo-1-1',
    level: 1,
    stageLabel: 'Misi 1A',
    title: 'Langkah Pertama (Sequence)',
    concept: 'Sekuens (Urutan Instruksi)',
    description:
      'Susun perintah berurutan untuk memandu robot menuju bendera tujuan tanpa menabrak rintangan.',
    hint: 'Robot menghadap Kanan (Timur). Maju 2 langkah, belok Kiri ke atas, lalu belok Kanan ke bendera.',
    rows: 5,
    cols: 5,
    start: { r: 4, c: 0 },
    startDir: 'E',
    goal: { r: 2, c: 3 },
    walls: [
      { r: 4, c: 3 },
      { r: 3, c: 1 },
      { r: 2, c: 1 },
      { r: 1, c: 3 }
    ],
    allowedCommands: ['MOVE', 'LEFT', 'RIGHT'],
    maxBlocks: 10,
    optimalBlocks: 7
  },
  {
    id: 'algo-1-2',
    level: 1,
    stageLabel: 'Misi 1B',
    title: 'Jalur Berliku',
    concept: 'Sekuens & Orientasi Arah',
    description:
      'Robot kini menghadap ke Bawah (Selatan). Rancang urutan belokan dengan cermat sesuai arah pandang robot!',
    hint: 'Ingat arah kiri/kanan mengikuti arah hadap robot. Dari Selatan, Belok Kiri mengarah ke Kanan layar (Timur).',
    rows: 5,
    cols: 5,
    start: { r: 0, c: 0 },
    startDir: 'S',
    goal: { r: 4, c: 4 },
    walls: [
      { r: 0, c: 2 },
      { r: 2, c: 0 },
      { r: 2, c: 1 },
      { r: 3, c: 2 },
      { r: 4, c: 2 },
      { r: 1, c: 4 }
    ],
    allowedCommands: ['MOVE', 'LEFT', 'RIGHT'],
    maxBlocks: 14,
    optimalBlocks: 11
  },

  // ================= LEVEL 2: EFISIENSI LOOP =================
  {
    id: 'algo-2-1',
    level: 2,
    stageLabel: 'Misi 2A',
    title: 'Tangga Berulang',
    concept: 'Perulangan (Loop / Repeat)',
    description:
      'Slot blok dibatasi maksimal 7 blok! Temukan pola tangga yang berulang dan masukkan ke dalam blok Repeat.',
    hint: 'Tambahkan blok Repeat (4x), klik di dalamnya untuk memilih loop, lalu isi: Maju, Kiri, Maju, Kanan.',
    rows: 6,
    cols: 6,
    start: { r: 5, c: 0 },
    startDir: 'E',
    goal: { r: 1, c: 4 },
    walls: [
      { r: 4, c: 0 },
      { r: 3, c: 1 },
      { r: 2, c: 2 },
      { r: 1, c: 3 },
      { r: 5, c: 2 },
      { r: 4, c: 3 },
      { r: 3, c: 4 },
      { r: 2, c: 5 }
    ],
    allowedCommands: ['MOVE', 'LEFT', 'RIGHT', 'REPEAT'],
    maxBlocks: 7,
    optimalBlocks: 5
  },
  {
    id: 'algo-2-2',
    level: 2,
    stageLabel: 'Misi 2B',
    title: 'Mengelilingi Pilar',
    concept: 'Kompresi Pola dengan Loop',
    description:
      'Jalur bawah tertutup pilar. Gunakan Repeat untuk menempuh 3 sisi jalur secara otomatis dengan maksimal 7 blok!',
    hint: 'Setiap sisi terdiri dari 3 langkah Maju lalu Belok Kanan. Ulangi pola itu 3 kali di dalam Repeat!',
    rows: 6,
    cols: 6,
    start: { r: 4, c: 1 },
    startDir: 'N',
    goal: { r: 4, c: 4 },
    walls: [
      { r: 2, c: 2 },
      { r: 2, c: 3 },
      { r: 3, c: 2 },
      { r: 3, c: 3 },
      { r: 4, c: 2 },
      { r: 4, c: 3 }
    ],
    allowedCommands: ['MOVE', 'LEFT', 'RIGHT', 'REPEAT'],
    maxBlocks: 7,
    optimalBlocks: 5
  },

  // ================= LEVEL 3: LOGIKA KONDISIONAL =================
  {
    id: 'algo-3-1',
    level: 3,
    stageLabel: 'Misi 3A',
    title: 'Robot Sensor Tembok',
    concept: 'Percabangan Kondisional (If)',
    description:
      'Maksimal hanya 5 blok! Buat robot berjalan otonom menyusuri lorong dengan mengecek tembok sebelum melangkah.',
    hint: 'Buat 1 blok Repeat (12x) berisi: [Jika Tembok → Kanan] lalu [Maju]. Robot akan otomatis berbelok saat menemui dinding!',
    rows: 6,
    cols: 6,
    start: { r: 5, c: 0 },
    startDir: 'N',
    goal: { r: 4, c: 4 },
    walls: [
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
      { r: 0, c: 4 },
      { r: 0, c: 5 },
      { r: 1, c: 5 },
      { r: 2, c: 5 },
      { r: 3, c: 5 },
      { r: 4, c: 5 },
      { r: 5, c: 5 },
      { r: 2, c: 2 },
      { r: 2, c: 3 },
      { r: 3, c: 1 },
      { r: 3, c: 2 },
      { r: 3, c: 3 },
      { r: 4, c: 1 },
      { r: 5, c: 1 }
    ],
    allowedCommands: ['MOVE', 'LEFT', 'RIGHT', 'REPEAT', 'IF_WALL_RIGHT'],
    maxBlocks: 5,
    optimalBlocks: 3
  },
  {
    id: 'algo-3-2',
    level: 3,
    stageLabel: 'Misi 3B',
    title: 'Labirin Dua Sensor',
    concept: 'Kombinasi Loop & Dua Kondisi',
    description:
      'Robot harus berbelok ke kanan di bagian atas, lalu berbelok ke kiri di lorong bawah. Batas: 8 blok!',
    hint: 'Gunakan 2 blok Repeat berurutan: Repeat(6x) dengan [If Tembok → Kanan, Maju], lalu Repeat(4x) dengan [If Tembok → Kiri, Maju].',
    rows: 6,
    cols: 6,
    start: { r: 5, c: 1 },
    startDir: 'N',
    goal: { r: 4, c: 5 },
    walls: [
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
      { r: 1, c: 4 },
      { r: 2, c: 2 },
      { r: 3, c: 2 },
      { r: 4, c: 2 },
      { r: 2, c: 4 },
      { r: 3, c: 4 },
      { r: 5, c: 3 }
    ],
    allowedCommands: [
      'MOVE',
      'LEFT',
      'RIGHT',
      'REPEAT',
      'IF_WALL_RIGHT',
      'IF_WALL_LEFT'
    ],
    maxBlocks: 8,
    optimalBlocks: 6
  }
];
