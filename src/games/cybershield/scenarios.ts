import type { LevelNumber } from '../../types/game';

export type InspectZoneId = 'sender' | 'subject' | 'body' | 'link';

export interface InspectZone {
  id: InspectZoneId;
  label: string;
  content: string;
  isSuspicious: boolean;
  clueNote: string;
}

export interface CyberScenario {
  id: string;
  level: LevelNumber;
  channel: 'Email' | 'Chat / WA' | 'SMS';
  verdict: 'safe' | 'phishing';
  attackType: string;
  zones: InspectZone[];
  explanation: string;
  tip: string;
}

export const CYBER_SCENARIOS: CyberScenario[] = [
  // ================= LEVEL 1: PHISHING DASAR =================
  {
    id: 'l1-1',
    level: 1,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'Domain Typo & Hadiah Palsu',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Undian Resmi Nasional <promo@bank-naslonal-hadiah.xyz>',
        isSuspicious: true,
        clueNote: 'Domain memakai huruf "l" menggantikan "i" (naslonal) dan ekstensi .xyz.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'SELAMAT! Anda Menang Rp 25.000.000 Hari Ini!',
        isSuspicious: true,
        clueNote: 'Iming-iming hadiah besar tanpa pernah mengikuti undian.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Nomor Anda terpilih sebagai pemenang utama. Segera klaim sebelum pukul 17.00 atau hadiah hangus dan diberikan ke peserta lain.',
        isSuspicious: true,
        clueNote: 'Memakai tenggat waktu palsu untuk membuat korban panik.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'http://klaim-hadiah-cepat.xyz/formulir-atm',
        isSuspicious: true,
        clueNote: 'Menggunakan HTTP tidak terenkripsi dan meminta data formulir ATM.'
      }
    ],
    explanation:
      'Ini adalah phishing klasik bermodus hadiah palsu. Domain pengirim memakai typo ("naslonal") dan ekstensi murahan (.xyz) serta mengarahkan ke tautan HTTP yang mencurigakan.',
    tip: 'Institusi resmi tidak pernah meminta data rekening atau PIN melalui tautan undian mendadak.'
  },
  {
    id: 'l1-2',
    level: 1,
    channel: 'Email',
    verdict: 'safe',
    attackType: 'Email Akademik Resmi',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Biro Akademik Kampus <akademik@kampus-nusantara.ac.id>',
        isSuspicious: false,
        clueNote: 'Menggunakan domain resmi institusi pendidikan (.ac.id).'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Jadwal Pengisian KRS Semester Genap 2026/2027',
        isSuspicious: false,
        clueNote: 'Subjek informatif dan sesuai kalender akademik normal.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Mahasiswa diimbau melakukan perwalian dan pengisian KRS sesuai jadwal fakultas masing-masing melalui portal SIAKAD resmi kampus. Tidak ada permintaan password via email.',
        isSuspicious: false,
        clueNote: 'Tidak ada paksaan mendesak atau permintaan kredensial.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://siakad.kampus-nusantara.ac.id/jadwal',
        isSuspicious: false,
        clueNote: 'HTTPS dengan subdomain resmi milik kampus (.ac.id).'
      }
    ],
    explanation:
      'Email ini AMAN. Pengirim menggunakan domain resmi .ac.id yang konsisten dengan tautan HTTPS tujuan, serta tidak meminta password atau OTP.',
    tip: 'Selalu cocokan domain pengirim dengan domain tautan tujuan sebelum mengklik.'
  },
  {
    id: 'l1-3',
    level: 1,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'Akun Palsu (Brand Spoofing)',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'PayPal Support <security@paypa1-verify-account.com>',
        isSuspicious: true,
        clueNote: 'Angka "1" menggantikan huruf "l" pada "paypa1".'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Akun Anda Ditangguhkan Sementara!',
        isSuspicious: true,
        clueNote: 'Menimbulkan kepanikan agar korban langsung mengklik link.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Kami mendeteksi aktivitas mencurigakan. Klik tombol di bawah untuk verifikasi ulang kartu kredit dan kata sandi Anda dalam 2 jam.',
        isSuspicious: true,
        clueNote: 'Meminta verifikasi ulang kartu kredit dan kata sandi lewat tautan email.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://paypa1-verify-account.com/login',
        isSuspicious: true,
        clueNote: 'Bukan domain resmi paypal.com.'
      }
    ],
    explanation:
      'Ini adalah phishing brand spoofing. Penyerang mengganti huruf "l" dengan angka "1" (paypa1) untuk menipu mata sekilas.',
    tip: 'Buka situs layanan keuangan dengan mengetik alamatnya sendiri di browser, jangan lewat tautan email.'
  },
  {
    id: 'l1-4',
    level: 1,
    channel: 'SMS',
    verdict: 'phishing',
    attackType: 'Smishing (SMS Phishing)',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: '+62 812-9988-xxxx (Nomor Pribadi)',
        isSuspicious: true,
        clueNote: 'Layanan resmi pemerintah/perusahaan tidak memakai nomor HP pribadi.'
      },
      {
        id: 'subject',
        label: 'Konteks',
        content: 'Pemberitahuan Bantuan Subsidi Kuota & Tunai',
        isSuspicious: false,
        clueNote: 'Topik umum yang sering dipakai memancing klik.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Anda terdaftar menerima dana bantuan Rp 1.500.000. Masukkan NIK, nama ibu kandung, dan PIN m-banking di link berikut untuk pencairan.',
        isSuspicious: true,
        clueNote: 'Meminta data sensitif (NIK, nama ibu kandung, dan PIN m-banking).'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://bit.ly/cair-dana-cepat-99',
        isSuspicious: true,
        clueNote: 'URL shortener menyembunyikan alamat situs palsu.'
      }
    ],
    explanation:
      'Pesan SMS ini adalah Smishing. Nomor pengirim pribadi, memakai URL shortener, dan meminta data yang sangat rahasia seperti PIN m-banking.',
    tip: 'Jangan pernah membagikan PIN atau nama ibu kandung melalui tautan shortener dari nomor tak dikenal.'
  },

  // ================= LEVEL 2: SOCIAL ENGINEERING & OTP =================
  {
    id: 'l2-1',
    level: 2,
    channel: 'Chat / WA',
    verdict: 'phishing',
    attackType: 'Malware Kurir Paket (.APK)',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Kurir Ekspres (+62 857-4410-xxxx)',
        isSuspicious: true,
        clueNote: 'Nomor tidak dikenal mengatasnamakan kurir tanpa resi jelas.'
      },
      {
        id: 'subject',
        label: 'Konteks',
        content: 'Konfirmasi Foto Paket Gagal Kirim',
        isSuspicious: false,
        clueNote: 'Dalih klasik agar korban penasaran membuka lampiran.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Permisi kak, paket atas nama kakak alamatnya kurang jelas. Tolong cek foto resi paketnya di file yang saya kirim ya kak, segera.',
        isSuspicious: true,
        clueNote: 'Mendorong korban membuka file lampiran dengan dalih foto paket.'
      },
      {
        id: 'link',
        label: 'Lampiran',
        content: 'Lihat_Foto_Paket_Resi.apk (4.2 MB)',
        isSuspicious: true,
        clueNote: 'File berekstensi .apk adalah aplikasi Android berbahaya, bukan gambar (.jpg/.png)!'
      }
    ],
    explanation:
      'Modus penipuan kurir paket file .APK! Jika di-install, aplikasi ini mencuri SMS OTP m-banking dan mengambil alih akun korban.',
    tip: 'Foto asli selalu berakhiran .jpg/.png, bukan .apk. Jangan pernah install APK dari chat.'
  },
  {
    id: 'l2-2',
    level: 2,
    channel: 'Chat / WA',
    verdict: 'phishing',
    attackType: 'Pretexting / Pencurian OTP',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'CS Resmi DompetDigital (Akun Baru, Tanpa Centang Hijau)',
        isSuspicious: true,
        clueNote: 'Akun layanan pelanggan tidak terverifikasi.'
      },
      {
        id: 'subject',
        label: 'Konteks',
        content: 'Pembatalan Transaksi Mencurigakan Rp 4.500.000',
        isSuspicious: true,
        clueNote: 'Menciptakan kepanikan transaksi besar agar korban patuh.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Halo, ada upaya pembobolan saldo Anda sebesar Rp 4.500.000. Untuk membatalkan transaksi, segera kirimkan 6 digit kode OTP yang baru masuk ke SMS Anda!',
        isSuspicious: true,
        clueNote: 'Meminta kode OTP dengan dalih pembatalan transaksi.'
      },
      {
        id: 'link',
        label: 'Lampiran',
        content: 'Tidak ada tautan — meminta balasan OTP langsung',
        isSuspicious: false,
        clueNote: 'Serangan tidak selalu memakai link; meminta OTP langsung juga social engineering.'
      }
    ],
    explanation:
      'Penipu memakai teknik pretexting agar korban panik dan menyerahkan kode OTP. Padahal OTP tersebut justru dipakai penipu untuk masuk ke akun korban.',
    tip: 'Kode OTP bersifat rahasia mutlak. Pihak bank/dompet digital asli TIDAK PERNAH meminta OTP.'
  },
  {
    id: 'l2-3',
    level: 2,
    channel: 'Email',
    verdict: 'safe',
    attackType: 'Notifikasi Keamanan Resmi',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Keamanan Akun <no-reply@accounts.google.com>',
        isSuspicious: false,
        clueNote: 'Domain resmi milik Google.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Peringatan keamanan: Login baru di Windows (Jakarta)',
        isSuspicious: false,
        clueNote: 'Notifikasi informatif standar saat login di perangkat baru.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Akun Anda baru saja login dari perangkat Windows. Jika ini Anda, abaikan pesan ini. Jika bukan, buka aplikasi Google atau halaman Manage Account langsung dari browser Anda.',
        isSuspicious: false,
        clueNote: 'Tidak memaksa klik link login dan tidak meminta password/OTP.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://myaccount.google.com/notifications',
        isSuspicious: false,
        clueNote: 'Domain resmi HTTPS myaccount.google.com.'
      }
    ],
    explanation:
      'Email ini AMAN. Pengirim dan tautan menggunakan domain resmi google.com, serta pesan menyarankan pengecekan langsung tanpa meminta data rahasia.',
    tip: 'Email notifikasi resmi biasanya memberi opsi "abaikan jika ini Anda" dan mengarah ke domain asli.'
  },
  {
    id: 'l2-4',
    level: 2,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'Impersonasi Admin IT',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'IT Helpdesk <admin-it-kampus@gmail.com>',
        isSuspicious: true,
        clueNote: 'Admin IT institusi tidak memakai alamat @gmail.com gratisan.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'PENTING: Migrasi Server Email Mahasiswa Malam Ini',
        isSuspicious: true,
        clueNote: 'Menggunakan tekanan urgensi agar korban terburu-buru.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Agar akun email kampus Anda tidak terhapus saat migrasi server pukul 23.00, isi Google Form di bawah beserta username dan password lama Anda.',
        isSuspicious: true,
        clueNote: 'Meminta password melalui formulir eksternal adalah ciri pasti credential harvesting.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://docs.google.com/forms/d/e/migrasi-akun-palsu',
        isSuspicious: true,
        clueNote: 'Form publik dipakai untuk mengumpulkan username dan password korban.'
      }
    ],
    explanation:
      'Ini adalah serangan social engineering yang menyamar sebagai IT Helpdesk. Admin IT asli tidak butuh password Anda untuk migrasi server, dan tidak memakai @gmail.com maupun Google Form untuk meminta sandi.',
    tip: 'Jangan pernah menuliskan password akun di Google Form atau formulir pihak ketiga.'
  },
  {
    id: 'l2-5',
    level: 2,
    channel: 'Chat / WA',
    verdict: 'phishing',
    attackType: 'Account Takeover Teman',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Kontak Teman Kuliah (Mengaku ganti nomor sementara)',
        isSuspicious: true,
        clueNote: 'Nomor baru mengaku teman dan langsung meminta uang/kode.'
      },
      {
        id: 'subject',
        label: 'Konteks',
        content: 'Pinjam Uang Mendadak untuk Bayar Rumah Sakit',
        isSuspicious: true,
        clueNote: 'Memanfaatkan empati dan situasi darurat.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Bro tolong banget lagi di IGD dompet ketinggalan. Transfer dulu Rp 500rb ke rekening temenku ini ya, ntar malam langsung kuganti.',
        isSuspicious: true,
        clueNote: 'Meminta transfer ke rekening orang lain dengan tergesa-gesa.'
      },
      {
        id: 'link',
        label: 'Rekening Tujuan',
        content: 'Bank XYZ a.n. Budi Santoso (Bukan nama teman Anda)',
        isSuspicious: true,
        clueNote: 'Nama pemilik rekening berbeda dari identitas pengirim.'
      }
    ],
    explanation:
      'Penipuan social engineering dengan menyamar sebagai teman atau menggunakan akun teman yang diretas, lalu meminta transfer ke rekening berbeda.',
    tip: 'Selalu lakukan verifikasi lewat telepon suara atau video call ke nomor lama sebelum mentransfer uang darurat.'
  },

  // ================= LEVEL 3: SPEAR PHISHING & TIMER =================
  {
    id: 'l3-1',
    level: 3,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'Subdomain Deception',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Microsoft 365 Security <alert@login.microsoftonline.com.verify-user.net>',
        isSuspicious: true,
        clueNote: 'Domain aslinya adalah "verify-user.net"! "microsoftonline.com" hanya subdomain pengecoh.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Sesi Autentikasi Dua Faktor (2FA) Anda Kedaluwarsa',
        isSuspicious: true,
        clueNote: 'Dalih teknis meyakinkan agar pengguna melakukan login ulang.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Kebijakan keamanan organisasi mewajibkan pembaruan token SSO Anda hari ini untuk tetap mengakses email dan OneDrive.',
        isSuspicious: false,
        clueNote: 'Bahasa terlihat profesional dan rapi—ciri khas spear phishing.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://login.microsoftonline.com.verify-user.net/sso',
        isSuspicious: true,
        clueNote: 'Domain akar berada di bagian paling kanan sebelum "/" yaitu verify-user.net.'
      }
    ],
    explanation:
      'Serangan canggih memakai trik subdomain! Banyak orang hanya membaca bagian kiri URL ("login.microsoftonline.com"), padahal domain sesungguhnya adalah "verify-user.net".',
    tip: 'Cara membaca URL dengan benar: cek bagian paling kanan sebelum tanda "/" pertama.'
  },
  {
    id: 'l3-2',
    level: 3,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'Invoice Palsu & Lampiran HTML',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Finance Vendor <billing@vendor-loglstik.co.id>',
        isSuspicious: true,
        clueNote: 'Homograph/typo halus: "loglstik" memakai "l" kecil bukan "i".'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Re: Tagihan Terlambat #INV-2026-8841',
        isSuspicious: false,
        clueNote: 'Memakai awalan "Re:" palsu agar terlihat seperti balasan percakapan lama.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Terlampir salinan faktur revisi bulan Desember. Silakan buka lampiran untuk melihat rincian pembayaran yang jatuh tempo.',
        isSuspicious: false,
        clueNote: 'Nada pesan terlihat bisnis formal.'
      },
      {
        id: 'link',
        label: 'Lampiran',
        content: 'Invoice_INV8841.pdf.html (210 KB)',
        isSuspicious: true,
        clueNote: 'Ekstensi ganda (.pdf.html)! Saat dibuka akan menjalankan halaman login phishing lokal.'
      }
    ],
    explanation:
      'Spear phishing menargetkan bagian keuangan/administrasi dengan ekstensi file ganda (.pdf.html) dan domain typo halus ("loglstik").',
    tip: 'Waspadai file lampiran berekstensi ganda seperti .pdf.html, .doc.exe, atau .zip berisi skrip.'
  },
  {
    id: 'l3-3',
    level: 3,
    channel: 'Email',
    verdict: 'safe',
    attackType: 'Pengumuman HR Internal Resmi',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'People & HR Team <hr@nusatech.co.id>',
        isSuspicious: false,
        clueNote: 'Domain internal perusahaan resmi (.co.id) tanpa typo.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Pembaruan Kebijakan Cuti Tahunan 2027',
        isSuspicious: false,
        clueNote: 'Informasi kebijakan internal yang wajar.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Halo rekan-rekan, dokumen kebijakan cuti terbaru sudah diunggah ke portal intranet perusahaan. Silakan dibaca saat waktu luang. Tidak diperlukan konfirmasi password.',
        isSuspicious: false,
        clueNote: 'Tidak ada urgensi palsu maupun permintaan data pribadi.'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://intranet.nusatech.co.id/hr/cuti-2027.pdf',
        isSuspicious: false,
        clueNote: 'Menggunakan HTTPS ke domain perusahaan yang sama persis dengan pengirim.'
      }
    ],
    explanation:
      'Email ini AMAN. Pengirim dan tautan berada di domain yang sama persis (nusatech.co.id), tidak ada manipulasi subdomain atau file berbahaya.',
    tip: 'Jangan parno berlebihan—verifikasi pengirim, domain URL, dan ada tidaknya permintaan data sensitif.'
  },
  {
    id: 'l3-4',
    level: 3,
    channel: 'Email',
    verdict: 'phishing',
    attackType: 'OAuth / Consent Phishing',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Workspace Cloud <noreply@workspace-sync-app.io>',
        isSuspicious: true,
        clueNote: 'Aplikasi pihak ketiga tak dikenal mengatasnamakan Workspace.'
      },
      {
        id: 'subject',
        label: 'Subjek',
        content: 'Izin Sinkronisasi Kalender & Drive Diperlukan',
        isSuspicious: false,
        clueNote: 'Menyamar sebagai permintaan izin aplikasi produktivitas.'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Klik tombol di bawah untuk memberikan izin baca & kelola seluruh email serta Google Drive Anda agar fitur pencadangan otomatis aktif.',
        isSuspicious: true,
        clueNote: 'Meminta izin OAuth berlebihan ("baca & kelola seluruh email & Drive").'
      },
      {
        id: 'link',
        label: 'Tautan',
        content: 'https://workspace-sync-app.io/oauth/grant-all',
        isSuspicious: true,
        clueNote: 'Mengajak pengguna menyetujui akses penuh aplikasi pihak ketiga.'
      }
    ],
    explanation:
      'Ini adalah Consent/OAuth Phishing. Penyerang tidak mencuri password, melainkan menipu korban agar menyetujui izin akses aplikasi berbahaya ke email dan Drive.',
    tip: 'Selalu baca daftar izin (permissions) sebelum mengklik "Allow/Izinkan" saat login via Google/Microsoft.'
  },
  {
    id: 'l3-5',
    level: 3,
    channel: 'Chat / WA',
    verdict: 'phishing',
    attackType: 'CEO Fraud / Whaling',
    zones: [
      {
        id: 'sender',
        label: 'Pengirim',
        content: 'Direktur Utama (+62 811-xxxx-901 — Nomor Tidak Disimpan)',
        isSuspicious: true,
        clueNote: 'Mengaku atasan memakai nomor baru yang tidak terdaftar.'
      },
      {
        id: 'subject',
        label: 'Konteks',
        content: 'Instruksi Rahasia Saat Rapat Direksi',
        isSuspicious: true,
        clueNote: 'Melarang korban menghubungi pihak lain ("rahasia", "jangan telepon").'
      },
      {
        id: 'body',
        label: 'Isi Pesan',
        content:
          'Saya lagi rapat tertutup, jangan ditelepon dulu. Tolong belikan 5 voucher digital senilai @Rp 1 juta dan kirimkan kodenya ke chat ini dalam 15 menit untuk tamu VIP.',
        isSuspicious: true,
        clueNote: 'Meminta pembelian voucher/gift card cepat dengan dalih rapat dan kerahasiaan.'
      },
      {
        id: 'link',
        label: 'Tindakan Diminta',
        content: 'Kirim kode redeem voucher via chat',
        isSuspicious: true,
        clueNote: 'Gift card/voucher tidak bisa dilacak atau dibatalkan setelah kode dikirim.'
      }
    ],
    explanation:
      'Modus CEO Fraud: penipu menyamar menjadi atasan yang sedang rapat, melarang korban menelepon, lalu meminta voucher atau transfer cepat.',
    tip: 'Jika atasan meminta transaksi tidak wajar sambil melarang konfirmasi suara, hampir pasti itu penipuan.'
  }
];
