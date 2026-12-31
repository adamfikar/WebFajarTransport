export type LayoutPreset = 'big-60-2-3' | 'big-45-2-2' | 'medium-29-2-2'

export interface BusDTO {
  id: string
  name: string
  slug: string
  category: 'big-bus' | 'medium-bus'
  seatCount: number
  seatConfigLabel: string
  layoutPreset: LayoutPreset
  defaultSeatId: string
  sortOrder: number
  badge?: string
  tagline: string
  legroomCm: number
  reclineDegree: number
  idealFor: string
  amenities: string[]
  exteriorImageUrl: string
  povImages: {
    front: string
    middle: string
    rear: string
  }
  hasCustomPov?: boolean
  whatsappIntro?: string
}

export interface FacilityDTO {
  id: string
  title: string
  description: string
  category: 'comfort' | 'entertainment' | 'safety'
  iconName: string
}

export interface ServiceDTO {
  id: string
  title: string
  description: string
  tag: string
}

export interface ClientDTO {
  id: string
  name: string
  sector: 'corporate' | 'education' | 'institution'
  featured: boolean
}

export interface LocationDTO {
  name: string
  address: string
  phones: string[]
  fax?: string
  mapsUrl: string
}

export interface SiteSettingsDTO {
  whatsappNumber: string
  whatsappDisplay: string
  primaryPhone: string
  email: string
  defaultWhatsappMessage: string
  companyLegalName: string
  foundedYear: number
  heroBadge: string
  heroHeadline: string
  heroSubheadline: string
  heroImageUrl: string
  aboutSummary: string
  vision: string
  mission: string
  motto: string
  commitments: string[]
  locations: LocationDTO[]
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
  whatsappNumber: '6281116006645',
  whatsappDisplay: 'Fast Response • Senin–Minggu 08:00–21:00 WIB',
  primaryPhone: '+62-21-6006645',
  email: 'marketing@fajartransport.com',
  defaultWhatsappMessage:
    'Halo Fajar Transport, saya ingin menanyakan ketersediaan armada dan penawaran sewa bus pariwisata.',
  companyLegalName: 'PT. FajarCemerlang BinaKharisma',
  foundedYear: 1990,
  heroBadge: 'SEJAK 1990 • 35+ TAHUN SAHABAT PERJALANAN ANDA',
  heroHeadline: 'Sewa Bus Pariwisata Terpercaya Sejak 1990.',
  heroSubheadline:
    'Cek denah kursi Big Bus 60 & 45 Seat hingga Medium Bus 29 Seat, rasakan POV kabin dari setiap kursi, lalu konsultasi langsung via WhatsApp.',
  heroImageUrl: '/images/hero-bus-dawn.jpg',
  aboutSummary:
    'Direncanakan sejak 1987 dan resmi berdiri pada Oktober 1990 oleh Bapak Freddy Halim sebagai Fajar Tour dengan 10 karyawan, kini PT. FajarCemerlang BinaKharisma (Fajar Transport) berkembang bersama sekitar 100 tenaga profesional dan pengemudi berpengalaman melayani rombongan perusahaan, sekolah, dan wisata keluarga.',
  vision:
    'Menjadi penyedia pilihan utama untuk pelayanan dan solusi transportasi pariwisata bagi setiap pelanggan kami.',
  mission:
    'Membangun kerja sama yang baik antara pelanggan, karyawan, dan manajemen untuk tercapainya kepuasan bersama melalui sarana transportasi yang aman, nyaman, berkualitas, dan terjangkau.',
  motto: 'Sekali dikenal, tetap dikenang...',
  commitments: [
    'Ketepatan Waktu',
    'Keramahan',
    'Kenyamanan',
    'Keamanan',
    'Kebersihan',
  ],
  locations: [
    {
      name: 'Head Office — Jakarta Barat',
      address: 'Jl. Mangga Besar Raya, Komp. Lokasari Blok B-28, Jakarta Barat',
      phones: ['+62-21-6006645', '+62-21-6591600', '+62-21-6591438', '+62-21-6591439'],
      fax: '+62-21-6591436',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Komplek+Lokasari+Blok+B-28+Jl+Mangga+Besar+Raya+Jakarta+Barat',
    },
    {
      name: 'Pool Bus 1 — Cibubur',
      address: 'Jl. M. Rafei No. 168 Ciangsana, Cibubur, Kab. Bogor, Jawa Barat',
      phones: ['+62-21-82498249'],
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Jl+M+Rafei+No+168+Ciangsana+Cibubur+Bogor',
    },
    {
      name: 'Pool Bus 2 & Workshop — Depok',
      address: 'Jl. Raya Akses UI / Jl. Pura No. 6, Pal Sigunung, Depok',
      phones: ['+62-21-8712365', '+62-21-87702935'],
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Jl+Raya+Akses+UI+Jl+Pura+No+6+Pal+Sigunung+Depok',
    },
  ],
}

export const DEFAULT_BUSES: BusDTO[] = [
  {
    id: 'big-bus-45',
    name: 'Big Bus 45 Seat',
    slug: 'big-bus-45',
    category: 'big-bus',
    seatCount: 45,
    seatConfigLabel: '2-2',
    layoutPreset: 'big-45-2-2',
    defaultSeatId: '3A',
    sortOrder: 1,
    badge: 'Paling Favorit Rombongan',
    tagline:
      'Kabin ekstra lega dengan konfigurasi 2-2 reclining seat. Ideal untuk outing perusahaan, wisata jarak jauh Jawa–Bali, dan rombongan eksekutif.',
    legroomCm: 84,
    reclineDegree: 135,
    idealFor: 'Outing Perusahaan, Wisata Keluarga Besar, Study Tour Jarak Jauh',
    amenities: [
      'AC Full Ducting Dingin',
      'Reclining Seat 2-2',
      'TV LCD & Audio Karaoke',
      'Dispenser Air Kabin',
      'Bagasi Bawah Luas',
      'Pintu Darurat & APAR',
    ],
    exteriorImageUrl: '/images/hero-bus-dawn.jpg',
    povImages: {
      front: '/images/pov-45-front.jpg',
      middle: '/images/pov-45-middle.jpg',
      rear: '/images/pov-45-rear.jpg',
    },
    hasCustomPov: true,
  },
  {
    id: 'big-bus-60',
    name: 'Big Bus 60 Seat',
    slug: 'big-bus-60',
    category: 'big-bus',
    seatCount: 60,
    seatConfigLabel: '2-3',
    layoutPreset: 'big-60-2-3',
    defaultSeatId: '3A',
    sortOrder: 2,
    badge: 'Kapasitas Maksimal',
    tagline:
      'Solusi paling efisien untuk rombongan besar hingga 60 penumpang dalam satu unit armada. Cocok untuk study tour sekolah, ziarah, dan antar jemput massal.',
    legroomCm: 76,
    reclineDegree: 125,
    idealFor: 'Study Tour Sekolah, Rombongan Ziarah, Antar Jemput Karyawan',
    amenities: [
      'AC Full Ducting Dingin',
      'Konfigurasi 2-3 (60 Seat)',
      'TV LCD & Karaoke',
      'Exhaust Fan Kabin',
      'Bagasi Bawah Besar',
      'Pemecah Kaca & APAR',
    ],
    exteriorImageUrl: '/images/hero-bus-dawn.jpg',
    povImages: {
      front: '/images/pov-60-middle.jpg',
      middle: '/images/pov-60-middle.jpg',
      rear: '/images/pov-60-middle.jpg',
    },
    hasCustomPov: true,
  },
  {
    id: 'medium-bus-29',
    name: 'Medium Bus 29 Seat',
    slug: 'medium-bus-29',
    category: 'medium-bus',
    seatCount: 29,
    seatConfigLabel: '2-2',
    layoutPreset: 'medium-29-2-2',
    defaultSeatId: '3A',
    sortOrder: 3,
    badge: 'Lincah & Akses Fleksibel',
    tagline:
      'Armada medium berkonfigurasi 2-2 yang nyaman sekaligus lincah menjangkau rute wisata perbukitan, villa, dan jalanan kota yang lebih sempit.',
    legroomCm: 80,
    reclineDegree: 130,
    idealFor: 'Gathering Divisi, Wisata Puncak/Lembang, Antar Jemput Sekolah & Haji',
    amenities: [
      'AC Kabin Merata',
      'Reclining Seat 2-2',
      'TV & Audio Video',
      'Akses Jalan Sempit/Villa',
      'Bagasi Kabin & Belakang',
      'Pintu Darurat & APAR',
    ],
    exteriorImageUrl: '/images/hero-bus-dawn.jpg',
    povImages: {
      front: '/images/pov-29-front.jpg',
      middle: '/images/pov-29-middle.jpg',
      rear: '/images/pov-29-rear.jpg',
    },
    hasCustomPov: true,
  },
]

export const DEFAULT_FACILITIES: FacilityDTO[] = [
  {
    id: 'lux-interior',
    title: 'Interior Nyaman & Reclining Seat',
    description:
      'Kursi ergonomis berbalut kain bersih dan terawat, lengkap dengan sandaran reclining serta jarak kaki lega untuk perjalanan jauh.',
    category: 'comfort',
    iconName: 'armchair',
  },
  {
    id: 'tv-audio',
    title: 'TV LCD, Audio & Karaoke',
    description:
      'Layar monitor depan dan tengah dengan sistem audio jernih serta mikrofon karaoke agar suasana rombongan tetap hidup.',
    category: 'entertainment',
    iconName: 'tv',
  },
  {
    id: 'ac-exhaust',
    title: 'AC Dingin & Exhaust Fan',
    description:
      'Pendingin kabin merata dengan kisi AC individu di tiap baris serta exhaust fan menjaga sirkulasi udara tetap segar.',
    category: 'comfort',
    iconName: 'wind',
  },
  {
    id: 'dispenser',
    title: 'Dispenser Air Kabin',
    description:
      'Tersedia fasilitas dispenser air minum di dalam kabin armada Big Bus untuk kenyamanan rombongan selama di jalan.',
    category: 'comfort',
    iconName: 'coffee',
  },
  {
    id: 'bagasi-luas',
    title: 'Bagasi Bawah Super Luas',
    description:
      'Kompartemen bagasi tembus bawah yang mampu menampung puluhan koper, dus oleh-oleh, hingga perlengkapan outing.',
    category: 'comfort',
    iconName: 'briefcase',
  },
  {
    id: 'pintu-darurat',
    title: 'Pintu Darurat (Emergency Exit)',
    description:
      'Pintu darurat berstandar keselamatan transportasi pariwisata dengan tuas akses cepat dan penandaan jelas.',
    category: 'safety',
    iconName: 'door-open',
  },
  {
    id: 'apar-palu',
    title: 'APAR & Palu Pemecah Kaca',
    description:
      'Setiap unit dilengkapi Alat Pemadam Api Ringan (APAR) terkalibrasi dan palu pemecah kaca di titik jendela strategis.',
    category: 'safety',
    iconName: 'shield-alert',
  },
]

export const DEFAULT_SERVICES: ServiceDTO[] = [
  {
    id: 'domestik-tour',
    title: 'Domestik & Inbound Tour',
    description:
      'Perjalanan wisata dalam kota Jakarta, Jawa Barat, Jawa Tengah, Yogyakarta, Jawa Timur, hingga Bali & Sumatra.',
    tag: 'Wisata',
  },
  {
    id: 'incentive-tour',
    title: 'Incentive & Corporate Outing',
    description:
      'Charter armada rapi dan tepat waktu untuk company gathering, rapat luar kota, dan kunjungan pabrik/klien korporat.',
    tag: 'Korporat',
  },
  {
    id: 'study-tour',
    title: 'Study Tour & Kunjungan Sekolah',
    description:
      'Dipercaya puluhan sekolah unggulan dan universitas dengan standar pengemudi sabar, ramah, dan mengutamakan keselamatan siswa.',
    tag: 'Pendidikan',
  },
  {
    id: 'ziarah-haji',
    title: 'Wisata Ziarah & Rombongan Haji',
    description:
      'Pengantaran rombongan ziarah Wali Songo, wisata religi, hingga antar jemput jemaah haji/umrah menuju asrama & bandara.',
    tag: 'Religi',
  },
  {
    id: 'antar-jemput-karyawan',
    title: 'Antar Jemput Karyawan & Sekolah',
    description:
      'Layanan kontrak operasional harian/bulanan untuk pabrik kawasan industri, perkantoran, dan institusi pendidikan.',
    tag: 'Kontrak Rutin',
  },
  {
    id: 'family-event',
    title: 'Acara Keluarga & Pernikahan',
    description:
      'Pengantaran tamu undangan, rombongan lamaran, dan liburan keluarga besar dengan kabin bersih dan kru profesional.',
    tag: 'Keluarga',
  },
]

export const DEFAULT_CLIENTS: ClientDTO[] = [
  { id: 'c1', name: 'BPK Penabur', sector: 'education', featured: true },
  { id: 'c2', name: 'Sharp Electronics', sector: 'corporate', featured: true },
  { id: 'c3', name: 'Sekolah Kristen IPEKA', sector: 'education', featured: true },
  { id: 'c4', name: 'Omron Indonesia', sector: 'corporate', featured: true },
  { id: 'c5', name: 'HM Sampoerna / Philip Morris', sector: 'corporate', featured: true },
  { id: 'c6', name: 'STP Trisakti', sector: 'education', featured: true },
  { id: 'c7', name: 'FDK Indonesia', sector: 'corporate', featured: false },
  { id: 'c8', name: 'KIA', sector: 'corporate', featured: false },
  { id: 'c9', name: 'Matahari Department Store', sector: 'corporate', featured: false },
  { id: 'c10', name: 'Surya Raya Rubberindo (FDR)', sector: 'corporate', featured: false },
  { id: 'c11', name: 'Torrecid Indonesia', sector: 'corporate', featured: false },
  { id: 'c12', name: 'Ochiai Menara Indonesia', sector: 'corporate', featured: false },
  { id: 'c13', name: 'UTAC Manufacturing', sector: 'corporate', featured: false },
  { id: 'c14', name: 'Lucky Print Abadi', sector: 'corporate', featured: false },
  { id: 'c15', name: 'Sekolah Kalam Kudus', sector: 'education', featured: false },
  { id: 'c16', name: 'Sekolah Cakra Buana', sector: 'education', featured: false },
  { id: 'c17', name: 'Sekolah Budi Mulya', sector: 'education', featured: false },
  { id: 'c18', name: 'Sekolah Kristen Calvin', sector: 'education', featured: false },
  { id: 'c19', name: 'Sekolah Nisrina', sector: 'education', featured: false },
  { id: 'c20', name: 'PB PASI', sector: 'institution', featured: false },
  { id: 'c21', name: 'Garden Hotel Kemang', sector: 'institution', featured: false },
]
