import type { LevelNumber } from '../../types/game';

export interface EventChoice {
  id: string;
  label: string;
  description: string;
  cashDelta: number; // + / - to flexible wallet/cash
  savingsDelta: number; // + / - to savings/emergency fund
  debtDelta: number; // + increases paylater/debt
  wellbeingDelta: number; // + / - to wellbeing (0..100)
  isWise: boolean;
  feedback: string;
}

export interface FinanceEvent {
  id: string;
  week: 1 | 2 | 3 | 4;
  title: string;
  tag: 'Godaan' | 'Darurat' | 'Peluang' | 'Kebutuhan';
  story: string;
  choices: EventChoice[];
}

export interface FinLevelConfig {
  level: LevelNumber;
  title: string;
  income: number;
  minNeeds: number;
  targetSavings: number;
  minWellbeing: number;
  description: string;
  events: FinanceEvent[];
}

export function formatIDR(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export const FIN_LEVELS: Record<LevelNumber, FinLevelConfig> = {
  1: {
    level: 1,
    title: 'Budgeting Dasar',
    income: 2400000,
    minNeeds: 1400000,
    targetSavings: 450000,
    minWellbeing: 50,
    description:
      'Kelola uang bulanan Rp 2.400.000 dengan prinsip 50/30/20. Penuhi kebutuhan pokok, jaga saldo tidak minus, dan capai target tabungan.',
    events: [
      {
        id: 'f1-w1',
        week: 1,
        title: 'Ajakan Nongkrong Awal Bulan',
        tag: 'Godaan',
        story:
          'Teman-teman mengajak ngopi di kafe estetik sepulang kuliah karena baru menerima kiriman bulanan.',
        choices: [
          {
            id: 'f1-w1-a',
            label: 'Ikut pesan paket lengkap (Rp 160.000)',
            description: 'Langsung bayar dari dompet keinginan.',
            cashDelta: -160000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 10,
            isWise: false,
            feedback:
              'Boleh bersosialisasi, tapi menghabiskan Rp 160rb di minggu pertama menggerus ruang gerak dompetmu.'
          },
          {
            id: 'f1-w1-b',
            label: 'Kumpul di kos & patungan camilan (Rp 35.000)',
            description: 'Tetap akrab dengan biaya jauh lebih hemat.',
            cashDelta: -35000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 6,
            isWise: true,
            feedback:
              'Pilihan cerdas! Kamu tetap menjaga relasi dan kesehatan mental tanpa merusak anggaran bulanan.'
          }
        ]
      },
      {
        id: 'f1-w2',
        week: 2,
        title: 'Kendaraan / Transportasi Bermasalah',
        tag: 'Darurat',
        story:
          'Ban motor bocor dan perlu ganti ban dalam agar besok bisa berangkat praktikum pagi.',
        choices: [
          {
            id: 'f1-w2-a',
            label: 'Bayar servis dari dompet tunai (Rp 75.000)',
            description: 'Gunakan sisa anggaran kas bulanan.',
            cashDelta: -75000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 0,
            isWise: true,
            feedback:
              'Tepat! Pengeluaran kecil tak terduga sebaiknya diselesaikan tunai tanpa berutang.'
          },
          {
            id: 'f1-w2-b',
            label: 'Pinjam kas teman dulu (Utang Rp 90.000)',
            description: 'Tunda bayar bulan depan dengan janji traktir.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 90000,
            wellbeingDelta: -8,
            isWise: false,
            feedback:
              'Mengandalkan utang untuk pengeluaran rutin kecil menciptakan kebiasaan buruk di akhir bulan.'
          }
        ]
      },
      {
        id: 'f1-w3',
        week: 3,
        title: 'Promo Sepatu Diskon 40%',
        tag: 'Godaan',
        story:
          'Marketplace favoritmu memberi notifikasi "Diskon Terakhir Hari Ini" untuk sepatu incaranmu (masih punya sepatu layak pakai).',
        choices: [
          {
            id: 'f1-w3-a',
            label: 'Checkout sekarang (Rp 260.000)',
            description: 'Mumpung diskon besar!',
            cashDelta: -260000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 8,
            isWise: false,
            feedback:
              'Membeli barang yang belum dibutuhkan hanya karena diskon bukan berhemat, melainkan pemborosan.'
          },
          {
            id: 'f1-w3-b',
            label: 'Terapkan aturan tunda 48 jam (Rp 0)',
            description: 'Tahan pembelian impulsif dan fokus ke target tabungan.',
            cashDelta: 0,
            savingsDelta: 50000,
            debtDelta: 0,
            wellbeingDelta: 2,
            isWise: true,
            feedback:
              'Hebat! Aturan tunda 48 jam efektif meredam FOMO dan malah menambah tabunganmu.'
          }
        ]
      },
      {
        id: 'f1-w4',
        week: 4,
        title: 'Bonus Bantu Proyek Riset Dosen',
        tag: 'Peluang',
        story:
          'Kamu membantu rekap data penelitian selama akhir pekan dan mendapat honor Rp 150.000.',
        choices: [
          {
            id: 'f1-w4-a',
            label: 'Alokasikan 100% ke Tabungan (+Rp 150.000)',
            description: 'Perkuat dana tabungan akhir bulan.',
            cashDelta: 0,
            savingsDelta: 150000,
            debtDelta: 0,
            wellbeingDelta: -4,
            isWise: true,
            feedback:
              'Mantap! Menabung pendapatan tambahan langsung mempercepat pencapaian target finansial.'
          },
          {
            id: 'f1-w4-b',
            label: 'Habiskan buat pesta akhir bulan (Rp 150.000)',
            description: 'Rayakan selesainya tugas minggu ini.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 8,
            isWise: false,
            feedback:
              'Menghabiskan seluruh bonus secara instan membuat progres tabunganmu jalan di tempat.'
          }
        ]
      }
    ]
  },
  2: {
    level: 2,
    title: 'Jebakan Paylater & Dana Darurat',
    income: 2800000,
    minNeeds: 1600000,
    targetSavings: 650000,
    minWellbeing: 50,
    description:
      'Hadapi godaan Paylater, biaya servis mendadak, dan peluang kerja sampingan. Pastikan utang akhir bulan Rp 0!',
    events: [
      {
        id: 'f2-w1',
        week: 1,
        title: 'Flash Sale 12.12 + Paylater 0%*',
        tag: 'Godaan',
        story:
          'Ada promo earphone TWS Rp 350.000 dengan tawaran "Paylater cicilan ringan!" (ternyata ada biaya admin & layanan Rp 55.000).',
        choices: [
          {
            id: 'f2-w1-a',
            label: 'Aktifkan Paylater (Utang Rp 405.000)',
            description: 'Bawa pulang sekarang, bayar belakangan.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 405000,
            wellbeingDelta: 8,
            isWise: false,
            feedback:
              'Waspada! Paylater dengan biaya admin tersembunyi membuat total harga lebih mahal dan meninggalkan utang.'
          },
          {
            id: 'f2-w1-b',
            label: 'Beli tunai jika benar butuh (Rp 350.000)',
            description: 'Tanpa utang, tapi menguras kas tunai cukup besar.',
            cashDelta: -350000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 5,
            isWise: false,
            feedback:
              'Lebih baik dari Paylater karena bebas bunga, tetapi menghabiskan kas terlalu dini berisiko saat ada darurat.'
          },
          {
            id: 'f2-w1-c',
            label: 'Lewati promo (Rp 0)',
            description: 'Earphone lama masih berfungsi baik.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 0,
            isWise: true,
            feedback:
              'Disiplin! Menghindari pembelian konsumtif menjaga kas siap menghadapi kebutuhan darurat.'
          }
        ]
      },
      {
        id: 'f2-w2',
        week: 2,
        title: 'Kondisi Darurat: Charger & Baterai Laptop Drop',
        tag: 'Darurat',
        story:
          'Laptop untuk mengerjakan UAS tiba-tiba mati total karena adaptor rusak. Biaya perbaikan Rp 250.000.',
        choices: [
          {
            id: 'f2-w2-a',
            label: 'Ambil dari Dana Darurat / Tabungan (-Rp 250.000)',
            description: 'Inilah fungsi utama memiliki dana darurat.',
            cashDelta: 0,
            savingsDelta: -250000,
            debtDelta: 0,
            wellbeingDelta: 0,
            isWise: true,
            feedback:
              'Tepat sekali! Dana darurat melindungi arus kas harianmu agar tidak perlu berutang saat musibah datang.'
          },
          {
            id: 'f2-w2-b',
            label: 'Bayar dengan Pinjaman Online (Utang Rp 310.000)',
            description: 'Terkena bunga & biaya provisi tinggi.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 310000,
            wellbeingDelta: -12,
            isWise: false,
            feedback:
              'Pinjol berbunga tinggi hanya memperburuk beban keuangan bulan berikutnya.'
          }
        ]
      },
      {
        id: 'f2-w3',
        week: 3,
        title: 'Tawaran Freelance Desain UI',
        tag: 'Peluang',
        story:
          'Kenalanmu menawarkan proyek kilat pembuatan landing page dengan bayaran Rp 320.000 di akhir pekan.',
        choices: [
          {
            id: 'f2-w3-a',
            label: 'Ambil proyek & tabung hasilnya (+Rp 320.000)',
            description: 'Sedikit lelah, tapi memulihkan dana darurat.',
            cashDelta: 70000,
            savingsDelta: 250000,
            debtDelta: 0,
            wellbeingDelta: -10,
            isWise: true,
            feedback:
              'Produktif! Penghasilan tambahan langsung menutupi pengeluaran darurat minggu lalu.'
          },
          {
            id: 'f2-w3-b',
            label: 'Tolak demi istirahat penuh (Rp 0)',
            description: 'Menjaga energi dan waktu santai.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 10,
            isWise: false,
            feedback:
              'Istirahat memang penting, namun saat dana darurat terpakai, peluang side-income sangat membantu.'
          }
        ]
      },
      {
        id: 'f2-w4',
        week: 4,
        title: 'Evaluasi Langganan Digital (Subscription Creep)',
        tag: 'Kebutuhan',
        story:
          'Tagihan otomatis 3 platform streaming & cloud muncul bersamaan senilai Rp 180.000/bulan.',
        choices: [
          {
            id: 'f2-w4-a',
            label: 'Biarkan semua terpotong otomatis (-Rp 180.000)',
            description: 'Padahal dua di antaranya jarang dibuka.',
            cashDelta: -180000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 4,
            isWise: false,
            feedback:
              'Subscription creep diam-diam menyedot ratusan ribu rupiah tiap bulan untuk layanan yang jarang dipakai.'
          },
          {
            id: 'f2-w4-b',
            label: 'Audit & sisakan 1 layanan utama (-Rp 55.000)',
            description: 'Hemat Rp 125.000 langsung masuk tabungan.',
            cashDelta: -55000,
            savingsDelta: 75000,
            debtDelta: 0,
            wellbeingDelta: 2,
            isWise: true,
            feedback:
              'Bagus! Audit langganan rutin adalah cara mudah menghemat pengeluaran tetap bulanan.'
          }
        ]
      }
    ]
  },
  3: {
    level: 3,
    title: 'Krisis & Inflasi',
    income: 3000000,
    minNeeds: 1850000,
    targetSavings: 850000,
    minWellbeing: 50,
    description:
      'Biaya hidup naik akibat inflasi dan kamu harus menghindari investasi bodong sembari mengejar target tabungan tinggi Rp 850.000.',
    events: [
      {
        id: 'f3-w1',
        week: 1,
        title: 'Inflasi Harga Pangan & Listrik Kos',
        tag: 'Kebutuhan',
        story:
          'Harga bahan makan dan tarif listrik naik. Biaya kebutuhan bulan ini membengkak Rp 150.000 lebih tinggi.',
        choices: [
          {
            id: 'f3-w1-a',
            label: 'Tetap jajan pesan-antar harian (-Rp 180.000)',
            description: 'Praktis tanpa mengubah gaya hidup.',
            cashDelta: -180000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 4,
            isWise: false,
            feedback:
              'Tidak menyesuaikan gaya hidup saat inflasi membuat pos kas cepat habis oleh biaya ongkir & markup harga.'
          },
          {
            id: 'f3-w1-b',
            label: 'Masak hemat & bawa botol minum (-Rp 70.000)',
            description: 'Menekan dampak inflasi secara sehat.',
            cashDelta: -70000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: -4,
            isWise: true,
            feedback:
              'Adaptif! Mengubah kebiasaan konsumsi kecil sangat efektif meredam lonjakan inflasi.'
          }
        ]
      },
      {
        id: 'f3-w2',
        week: 2,
        title: 'Tawaran "Investasi Cuan 30% Seminggu"',
        tag: 'Godaan',
        story:
          'Di grup chat ada tawaran investasi kripto/titip dana yang menjanjikan profit pasti 30% dalam 7 hari.',
        choices: [
          {
            id: 'f3-w2-a',
            label: 'Ikut setor modal Rp 400.000',
            description: 'Tergiur keuntungan instan untuk kejar target tabungan.',
            cashDelta: 0,
            savingsDelta: -400000,
            debtDelta: 0,
            wellbeingDelta: -18,
            isWise: false,
            feedback:
              'WASPADA SCAM! Janji profit pasti & tidak masuk akal (30%/minggu) adalah ciri khas skema Ponzi. Uangmu raib!'
          },
          {
            id: 'f3-w2-b',
            label: 'Taruh tabungan di instrumen aman (+Rp 60.000)',
            description: 'Imbal hasil wajar di Reksa Dana Pasar Uang / deposito aman.',
            cashDelta: 0,
            savingsDelta: 60000,
            debtDelta: 0,
            wellbeingDelta: 4,
            isWise: true,
            feedback:
              'Bijak! Prinsip investasi sehat: pahami risikonya, pilih lembaga berizin resmi, dan hindari janji profit instan.'
          }
        ]
      },
      {
        id: 'f3-w3',
        week: 3,
        title: 'Darurat Beruntun: Obat Demam & Cetak Proyek',
        tag: 'Darurat',
        story:
          'Cuaca buruk membuatmu perlu beli obat klinik + biaya cetak laporan praktikum mendadak senilai Rp 200.000.',
        choices: [
          {
            id: 'f3-w3-a',
            label: 'Gunakan kombinasi kas & dana darurat (-Rp 200.000)',
            description: 'Bayar lunas tanpa cicilan.',
            cashDelta: -100000,
            savingsDelta: -100000,
            debtDelta: 0,
            wellbeingDelta: 6,
            isWise: true,
            feedback:
              'Keputusan tepat! Kesehatan dan kewajiban akademik adalah prioritas yang dibiayai dana darurat.'
          },
          {
            id: 'f3-w3-b',
            label: 'Paksakan sakit tanpa berobat & pakai paylater (-Rp 0 kas)',
            description: 'Kesehatan memburuk dan utang bertambah.',
            cashDelta: 0,
            savingsDelta: 0,
            debtDelta: 180000,
            wellbeingDelta: -22,
            isWise: false,
            feedback:
              'Mengabaikan kesehatan justru menurunkan produktivitas dan membebani finansial jangka panjang.'
          }
        ]
      },
      {
        id: 'f3-w4',
        week: 4,
        title: 'Peluang Tutor Privat & Asisten Lab',
        tag: 'Peluang',
        story:
          'Ada lowongan menjadi tutor materi pemrograman dasar selama 2 sesi dengan honor Rp 350.000.',
        choices: [
          {
            id: 'f3-w4-a',
            label: 'Ambil kelas tutor (+Rp 350.000)',
            description: 'Perkuat tabungan akhir bulan dan latih skill mengajar.',
            cashDelta: 100000,
            savingsDelta: 250000,
            debtDelta: 0,
            wellbeingDelta: -8,
            isWise: true,
            feedback:
              'Luar biasa! Mengubah keahlian menjadi pemasukan tambahan adalah strategi finansial mahasiswa terbaik.'
          },
          {
            id: 'f3-w4-b',
            label: 'Lewati saja dan belanja akhir bulan (-Rp 120.000)',
            description: 'Santai menikmati minggu terakhir.',
            cashDelta: -120000,
            savingsDelta: 0,
            debtDelta: 0,
            wellbeingDelta: 8,
            isWise: false,
            feedback:
              'Melewatkan pemasukan tambahan sekaligus belanja berlebih berisiko membuat target tabungan gagal tercapai.'
          }
        ]
      }
    ]
  }
};
