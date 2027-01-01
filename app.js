const API_URL = 'https://script.google.com/macros/s/AKfycbznMjFOHu1zwXwf6zBC_j8FRMrZhqIhvmHv4jVEo0dx3lsHZd9I4TcD4Geh1YtINhZXEw/exec';
const WA_ADMIN = '62895704144149';
const LOGO_URL = 'https://jsptrtf2.github.io/kdkmp-taman-endah/foto/logo_kdkmp.png';
const EMAIL_RESMI = 'kopdesmerahputihtamanendah@gmail.com';
const PER_PAGE = 24;
const PRODUK_CACHE_KEY = 'kdkmp_produk_cache_v1';
const PRODUK_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_IDLE_MS = 30 * 60 * 1000; // kunci otomatis 30 menit tidak aktif

const CHART_COLORS = ['#991b1b', '#15803d', '#1d4ed8', '#d97706', '#64748b'];
const DEFAULT_KATEGORI = ['Subsidi', 'Non Subsidi', 'UMKM'];

// ---- DATA STATIS RESMI (SESUAI DATA PENGGUNA) ----
const UNIT_USAHA_DATA = [
  {
    no: '01',
    id: 'gerai-sembako',
    nama: 'Gerai Sembako',
    status: 'on-progress',
    statusLabel: 'On Progress',
    icon: 'store',
    deskripsi: 'Unit layanan kebutuhan pokok harian masyarakat Desa Taman Endah dengan pencatatan harga dan stok terintegrasi ke katalog digital.',
    aktivitas: [
      'Penyediaan bahan kebutuhan pokok subsidi dan non-subsidi',
      'Transparansi harga dan ketersediaan stok melalui portal digital'
    ],
    ctaLabel: 'Lihat Katalog Produk',
    ctaPage: 'produk'
  },
  {
    no: '02',
    id: 'simpan-pinjam',
    nama: 'Unit Simpan Pinjam',
    status: 'coming-soon',
    statusLabel: 'Coming Soon',
    icon: 'wallet',
    deskripsi: 'Rencana layanan keuangan anggota koperasi untuk mendorong budaya menabung dan dukungan permodalan usaha desa secara tertib.',
    aktivitas: [
      'Sedang dalam tahap persiapan tata kelola dan ketentuan layanan',
      'Informasi pendaftaran akan diumumkan melalui kanal resmi'
    ]
  },
  {
    no: '03',
    id: 'logistik-distribusi',
    nama: 'Unit Logistik dan Distribusi',
    status: 'coming-soon',
    statusLabel: 'Coming Soon',
    icon: 'truck',
    deskripsi: 'Rencana lini usaha pendukung arus barang kebutuhan pokok maupun komoditas desa agar distribusi lebih terkoordinasi.',
    aktivitas: [
      'Persiapan skema operasional dan kemitraan pengiriman',
      'Mendukung kelancaran pasokan lintas unit usaha koperasi'
    ]
  },
  {
    no: '04',
    id: 'pergudangan',
    nama: 'Unit Pergudangan',
    status: 'coming-soon',
    statusLabel: 'Coming Soon',
    icon: 'warehouse',
    deskripsi: 'Rencana fasilitas penyimpanan komoditas dan stok barang dagang koperasi untuk menjaga ketersediaan serta mutu persediaan.',
    aktivitas: [
      'Tahap perencanaan sarana penyimpanan dan pencatatan stok',
      'Terintegrasi dengan rencana unit logistik dan gerai'
    ]
  },
  {
    no: '05',
    id: 'apotek-klinik',
    nama: 'Unit Apotek atau Klinik Desa',
    status: 'coming-soon',
    statusLabel: 'Coming Soon',
    icon: 'cross',
    deskripsi: 'Rencana layanan pendukung akses kesehatan dasar masyarakat desa melalui fasilitas kefarmasian atau klinik sesuai regulasi.',
    aktivitas: [
      'Menunggu kesiapan perizinan, tenaga kompeten, dan sarana',
      'Akan diinformasikan setelah tahapan persiapan selesai'
    ]
  },
  {
    no: '06',
    id: 'pertanian',
    nama: 'Unit Usaha Pertanian',
    status: 'coming-soon',
    statusLabel: 'Coming Soon',
    icon: 'sprout',
    deskripsi: 'Rencana penguatan sektor pertanian anggota dan masyarakat desa melalui layanan sarana produksi serta hilirisasi hasil panen.',
    aktivitas: [
      'Tahap pemetaan kebutuhan anggota dan potensi lokal',
      'Pengembangan bertahap mengikuti keputusan rapat anggota'
    ]
  }
];

const PENGURUS_DATA = [
  { nama: 'Heri Purwanto', jabatan: 'Ketua', inisial: 'HP', lead: true, foto: '' }, // isi mis. 'foto/heri.jpg'
  { nama: 'Muhammad Saroji', jabatan: 'Wakil Ketua Bidang Usaha', inisial: 'MS', lead: false, foto: '' }, // isi mis. 'foto/saroji.jpg'
  { nama: 'Ellya Apria Ningsih', jabatan: 'Wakil Ketua Bidang Anggota', inisial: 'EA', lead: false, foto: '' }, // isi mis. 'foto/ellya.jpg'
  { nama: 'Puji Muhaimin', jabatan: 'Sekretaris', inisial: 'PM', lead: false, foto: '' }, // isi mis. 'foto/puji.jpg'
  { nama: 'Rudi Hermanto', jabatan: 'Bendahara', inisial: 'RH', lead: false, foto: '' } // isi mis. 'foto/rudi.jpg'
];

const PENGAWAS_DATA = [
  { nama: 'Suyitno', jabatan: 'Pengawas', inisial: 'SY', foto: '' }, // isi mis. 'foto/suyitno.jpg'
  { nama: 'Paijo', jabatan: 'Pengawas', inisial: 'PJ', foto: '' }, // isi mis. 'foto/paijo.jpg'
  { nama: 'Eni Purwani', jabatan: 'Pengawas', inisial: 'EP', foto: '' } // isi mis. 'foto/eni.jpg'
];


const MANAJER_DATA = [
  { nama: 'Jaya Saputra, S.T.', jabatan: 'Manajer Operasional', inisial: 'JS', lead: true, foto: 'foto/jaya.png' },
  { nama: 'Coming Soon', jabatan: 'Asisten Manajer 1', inisial: 'AM', comingSoon: true, foto: '' },
  { nama: 'Coming Soon', jabatan: 'Asisten Manajer 2', inisial: 'AM', comingSoon: true, foto: '' },
  { nama: 'Coming Soon', jabatan: 'Kasir 1', inisial: 'KS', comingSoon: true, foto: '' },
  { nama: 'Coming Soon', jabatan: 'Kasir 2', inisial: 'KS', comingSoon: true, foto: '' },
  { nama: 'Coming Soon', jabatan: 'Pramuniaga 1', inisial: 'PM', comingSoon: true, foto: '' },
  { nama: 'Coming Soon', jabatan: 'Pramuniaga 2', inisial: 'PM', comingSoon: true, foto: '' }
];

const INFO_CATEGORIES = [
  'Semua',
  'Pengumuman',
  'Berita Kegiatan',
  'Dokumentasi Kegiatan',
  'Informasi Produk Baru',
  'Program Koperasi',
  'Agenda Koperasi'
];

// ---- PEMETAAN FILE HALAMAN DI FOLDER pages/ ----
const PAGE_MAP = {
  beranda: 'page-beranda',
  profil: 'page-profil',
  produk: 'page-produk',
  'unit-usaha': 'page-unit-usaha',
  pengelola: 'page-pengelola',
  informasi: 'page-informasi',
  kelola: 'tab-kelola',
  kasir: 'tab-kelola',
  laporan: 'tab-laporan'
};

const PAGE_FILES = {
  beranda: 'pages/beranda.html',
  profil: 'pages/profil.html',
  produk: 'pages/produk.html',
  'unit-usaha': 'pages/unit-usaha.html',
  pengelola: 'pages/pengelola.html',
  informasi: 'pages/informasi.html',
  kelola: 'pages/kelola.html',
  laporan: 'pages/laporan.html'
};

// ---- IKON LUCIDE INLINE ----
const LUCIDE_PATHS = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  newspaper: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
  'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'sliders-horizontal': '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  'bar-chart-3': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  warehouse: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
  cross: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
  sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'
};

function lucideIcon(name, size) {
  const s = size || 18;
  const path = LUCIDE_PATHS[name] || LUCIDE_PATHS.info;
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

function hydrateIcons() {
  document.querySelectorAll('.icon-slot[data-icon]').forEach(el => {
    const name = el.getAttribute('data-icon');
    const isLarge = el.closest('.kpi-icon, .unit-visual-icon, .empty-gallery-icon, .empty-editorial-icon');
    const isBottom = el.closest('.bnav-item');
    const sz = isLarge ? 22 : (isBottom ? 20 : 17);
    el.innerHTML = lucideIcon(name, sz);
  });
}

const PLACEHOLDER_SVG = lucideIcon('image', 24);
const EMPTY_SVG = `<div class="state-icon">${lucideIcon('search', 36)}</div>`;

// ---- STATE APLIKASI ----
const loadedPages = new Set();
const pageLoadPromises = {};
let allProduk = [];
let hasLoadedProduk = false;
let lastProdukError = '';
let lastSyncState = null;
let lastProdukSignature = '';
let lastProdukSavedAt = 0;
let produkFetchSeq = 0;
let pendingCategoryFilter = '';
let riwayatKelola = [];
let cart = [];
let restockCart = [];
let kasirMatches = [];
let restockMatches = [];
let opnameMatches = [];
let kelolaProdMatches = [];
let opnameSelectedId = '';
let prodEditId = '';
let pinKasir = '';
let pinLaporan = '';
let pendingPinTarget = '';
let isCheckingPin = false;
let idleTimer = null;
let confirmResolver = null;
let chartOmzetInst = null;
let chartTopInst = null;
let currentPage = 1;
let quickStockOnly = false;
let activeInfoCat = 'Semua';
let currentRoute = 'beranda';
let lastLaporanData = null;

// ---- UTILITAS KEAMANAN & FORMAT ----
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^(\.\/|\/|foto\/)/i.test(s) && !/^\/\//.test(s)) return s;
  return '';
}

function rp(n) {
  return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

function formatShortRp(n) {
  const val = Number(n) || 0;
  if (val === 0) return 'Rp0';
  if (val >= 1000000) {
    const jt = val / 1000000;
    return 'Rp' + (Number.isInteger(jt) ? String(jt) : jt.toFixed(1).replace('.', ',')) + 'jt';
  }
  if (val >= 1000) {
    const rb = val / 1000;
    return 'Rp' + (Number.isInteger(rb) ? String(rb) : rb.toFixed(1).replace('.', ',')) + 'rb';
  }
  return 'Rp' + val.toLocaleString('id-ID');
}

function formatTanggalID(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return String(iso || '');
  const p = iso.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}

function getLocalTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function shiftDateStr(iso, days) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) ? iso : getLocalTodayStr();
  const parts = base.split('-').map(n => parseInt(n, 10));
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function geserTanggalInput(inputId, deltaHari, triggerLaporan) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.value = shiftDateStr(el.value, deltaHari);
  if (triggerLaporan) muatLaporan();
}

function keHariIniInput(inputId, triggerLaporan) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.value = getLocalTodayStr();
  if (triggerLaporan) muatLaporan();
}

function isSubsidiCat(kat) {
  return String(kat || '').trim().toLowerCase() === 'subsidi';
}

function isUmkmCat(kat) {
  return String(kat || '').trim().toLowerCase() === 'umkm';
}

function getKatOrder(kat) {
  const k = String(kat || '').trim().toLowerCase();
  if (k === 'subsidi') return 0;
  if (k === 'non subsidi') return 1;
  if (k === 'umkm') return 2;
  return 3;
}

function getKatBadgeClass(kat) {
  if (isSubsidiCat(kat)) return ' subsidi';
  if (isUmkmCat(kat)) return ' umkm';
  return '';
}

function getKatIcon(kat) {
  if (isSubsidiCat(kat)) return 'shield-check';
  if (isUmkmCat(kat)) return 'store';
  return 'package';
}

function getKatalogRank(p) {
  if (isSubsidiCat(p.kategori)) return 0;
  return (Number(p.stok) || 0) <= 0 ? 2 : 1;
}

function getStokMeta(rawStok) {
  const n = Number(rawStok);
  const stok = Number.isFinite(n) ? n : 0;
  if (stok <= 0) return { stok, cls: 'out', label: 'Habis (0)' };
  if (stok <= 5) return { stok, cls: 'low', label: 'Menipis: ' + stok };
  return { stok, cls: 'safe', label: 'Tersedia: ' + stok };
}

function stokPillHtml(rawStok, compact) {
  const m = getStokMeta(rawStok);
  return `<span class="stok-pill ${m.cls}${compact ? ' compact' : ''}"><span class="stok-dot" aria-hidden="true"></span>${esc(m.label)}</span>`;
}

// ---- LOGO, ERROR GAMBAR & KONTAK ----
function handleLogoError(img) {
  if (!img.dataset.fallbackTried) {
    img.dataset.fallbackTried = '1';
    img.src = LOGO_URL;
    return;
  }
  const box = img.parentElement;
  if (box) box.innerHTML = '<span class="brand-logo-fallback">KDKMP</span>';
}

function handleImgError(img) {
  const wrap = img.parentElement;
  if (!wrap) return;
  wrap.classList.add('no-img');
  img.remove();
  const ph = document.createElement('div');
  ph.className = 'prod-placeholder';
  ph.innerHTML = PLACEHOLDER_SVG + '<span>Foto tidak tersedia</span>';
  wrap.insertBefore(ph, wrap.firstChild);
}

function handleMiniImgError(img) {
  const box = img.parentElement;
  if (box) box.innerHTML = PLACEHOLDER_SVG;
}

function handleTeamPhotoError(img) {
  const box = img.parentElement;
  if (!box) return;
  box.classList.remove('has-photo');
  box.textContent = img.dataset.inisial || '';
  box.setAttribute('aria-hidden', 'true');
}

function bukaWA(customText) {
  const pesan = encodeURIComponent(customText || 'Halo Admin KDKMP Taman Endah, saya ingin bertanya mengenai informasi koperasi atau ketersediaan produk.');
  window.open('https://wa.me/' + WA_ADMIN + '?text=' + pesan, '_blank', 'noopener,noreferrer');
}

function salinEmailResmi() {
  copyTextGeneric(EMAIL_RESMI, 'Email resmi berhasil disalin.');
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

function copyTextGeneric(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showNotif(successMsg, 'success'))
      .catch(() => showNotif(fallbackCopy(text) ? successMsg : 'Gagal menyalin teks.', fallbackCopy(text) ? 'success' : 'error'));
    return;
  }
  const ok = fallbackCopy(text);
  showNotif(ok ? successMsg : 'Gagal menyalin teks.', ok ? 'success' : 'error');
}

function showNotif(msg, type) {
  const el = document.getElementById('notif');
  if (!el) return;
  el.innerHTML = `<span>${esc(msg)}</span><button type="button" class="alert-close" aria-label="Tutup notifikasi" onclick="hideNotif()">&times;</button>`;
  el.className = 'alert ' + (type === 'error' ? 'error' : 'success');
}

function hideNotif() {
  const el = document.getElementById('notif');
  if (!el) return;
  el.className = 'alert';
  el.innerHTML = '';
}

// ---- API GOOGLE APPS SCRIPT ----
function isApiConfigured() {
  const url = API_URL.trim();
  return url.startsWith('https://script.google.com/') && /\/exec$/i.test(url);
}

async function parseJsonResponse(resp) {
  const text = await resp.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error('Respons server bukan JSON. Pastikan Deploy disetel ke "Anyone" dan URL berakhiran /exec.');
  }
}

async function apiGetProduk() {
  if (!isApiConfigured()) throw new Error('API_URL belum dikonfigurasi.');
  const resp = await fetch(API_URL.trim() + '?action=getProduk&_t=' + Date.now(), {
    method: 'GET',
    credentials: 'omit',
    redirect: 'follow'
  });
  if (!resp.ok) throw new Error('Koneksi server gagal (HTTP ' + resp.status + ').');
  const res = await parseJsonResponse(resp);
  if (!res || !res.ok) throw new Error((res && res.msg) || 'Gagal mengambil daftar produk.');
  return Array.isArray(res.data) ? res.data : [];
}

async function apiPost(action, payload) {
  if (!isApiConfigured()) throw new Error('API_URL belum dikonfigurasi.');
  const resp = await fetch(API_URL.trim(), {
    method: 'POST',
    credentials: 'omit',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action }, payload || {}))
  });
  if (!resp.ok) throw new Error('Koneksi server gagal (HTTP ' + resp.status + ').');
  return await parseJsonResponse(resp);
}

// ---- CACHE LOKAL (STALE-WHILE-REVALIDATE) ----
function readProdukCache() {
  try {
    const raw = localStorage.getItem(PRODUK_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.apiUrl !== API_URL.trim() || !Array.isArray(parsed.data) || !parsed.data.length || typeof parsed.savedAt !== 'number') return null;
    if (Date.now() - parsed.savedAt > PRODUK_CACHE_MAX_AGE_MS) return null;
    return parsed;
  } catch (e) { return null; }
}

function writeProdukCache(data, savedAt) {
  try {
    localStorage.setItem(PRODUK_CACHE_KEY, JSON.stringify({ v: 1, apiUrl: API_URL.trim(), savedAt, data }));
  } catch (e) {}
}

function formatSyncTime(ts) {
  if (!ts) return '';
  const dt = new Date(ts);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  if (dt.toDateString() === new Date().toDateString()) return hh + '.' + mm;
  return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')} ${hh}.${mm}`;
}

function setSyncStatus(state, timeLabel) {
  lastSyncState = { state, timeLabel };
  const el = document.getElementById('katalogSync');
  if (!el) return;
  if (state === 'syncing') {
    el.innerHTML = `<span class="sync-dot pulsing" aria-hidden="true"></span>${timeLabel ? 'Data ' + esc(timeLabel) + ' &bull; ' : ''}Menyegarkan...`;
  } else if (state === 'fresh') {
    el.innerHTML = `<span class="sync-dot fresh" aria-hidden="true"></span>Diperbarui ${esc(timeLabel)} WIB`;
  } else if (state === 'offline') {
    el.innerHTML = `<span class="sync-dot offline" aria-hidden="true"></span>Data ${esc(timeLabel)} &bull; <button type="button" class="sync-retry" onclick="muatProduk()">Coba lagi</button>`;
  } else {
    el.innerHTML = '';
  }
}

// ---- PEMUAT HALAMAN DARI FOLDER pages/ ----
function normalizePageKey(page) {
  if (page === 'kasir') return 'kelola';
  return PAGE_FILES[page] ? page : 'beranda';
}

function hydratePageContent(pageKey) {
  hydrateIcons();
  const todayStr = getLocalTodayStr();

  if (pageKey === 'beranda') {
    renderBerandaDynamic();
    renderUnitUsaha();
  } else if (pageKey === 'produk') {
    if (hasLoadedProduk) {
      applyProdukOptions();
      updateFilterControls();
      renderKatalog(false);
    } else if (lastProdukError) {
      renderErrorState(lastProdukError);
    } else {
      renderSkeleton();
      renderQuickChips();
    }
    if (lastSyncState) setSyncStatus(lastSyncState.state, lastSyncState.timeLabel);
  } else if (pageKey === 'unit-usaha') {
    renderUnitUsaha();
  } else if (pageKey === 'pengelola') {
    renderPengelola();
  } else if (pageKey === 'informasi') {
    renderInformasiTabs();
  } else if (pageKey === 'kelola') {
    ['kasirTanggal', 'restockTanggal', 'opnameTanggal'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = todayStr;
    });
    applyProdukOptions();
    renderCariKasir();
    renderCariRestock();
    renderKelolaProdukList();
    renderCariOpname();
    syncOpnameSelectedBox();
    updateCartTotalsUI();
    updateRestockTotalsUI();
    updateFotoPreview();
  } else if (pageKey === 'laporan') {
    const tglEl = document.getElementById('tglLaporan');
    if (tglEl && !tglEl.value) tglEl.value = todayStr;
  }
}

async function ensurePageLoaded(page) {
  const key = normalizePageKey(page);
  if (loadedPages.has(key)) return true;
  if (pageLoadPromises[key]) return pageLoadPromises[key];

  const target = document.getElementById(PAGE_MAP[key]);
  if (!target) return false;

  target.innerHTML = '<div class="container section-block"><div class="state-box"><p class="state-title">Memuat halaman...</p></div></div>';

  pageLoadPromises[key] = (async () => {
    try {
      const resp = await fetch(PAGE_FILES[key], { cache: 'no-cache' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      target.innerHTML = await resp.text();
      loadedPages.add(key);
      hydratePageContent(key);
      return true;
    } catch (err) {
      target.innerHTML = `
        <div class="container section-block">
          <div class="state-box">
            <p class="state-title">Halaman belum dapat dimuat</p>
            <p class="state-desc">Pastikan file <strong>${esc(PAGE_FILES[key])}</strong> sudah tersedia di repository dan halaman dibuka melalui GitHub Pages atau Live Server (bukan klik dua kali file lokal).</p>
            <button type="button" class="state-btn" onclick="reloadPage('${esc(key)}')">Coba Lagi</button>
          </div>
        </div>
      `;
      return false;
    } finally {
      delete pageLoadPromises[key];
    }
  })();

  return pageLoadPromises[key];
}

async function reloadPage(pageKey) {
  loadedPages.delete(pageKey);
  const ok = await ensurePageLoaded(pageKey);
  if (!ok) return;
  if (pageKey === 'produk' && !hasLoadedProduk) muatProduk();
  if (pageKey === 'kelola') { muatProduk(); muatRiwayatStokKelola(); }
  if (pageKey === 'laporan') muatLaporan();
}

// ---- ROUTING & NAVIGASI ----
async function navigateTo(page, opts) {
  if (page === 'kasir' || page === 'kelola') return pilihMenu('kasir');
  if (page === 'laporan') return pilihMenu('laporan');
  if (!PAGE_MAP[page]) page = 'beranda';

  currentRoute = page;
  Object.values(PAGE_MAP).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const activeEl = document.getElementById(PAGE_MAP[page]);
  if (activeEl) activeEl.classList.remove('hidden');

  document.querySelectorAll('.hnav-link').forEach(a => {
    const active = a.getAttribute('data-page') === page;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  document.querySelectorAll('.bnav-item').forEach(b => {
    const key = b.getAttribute('data-bnav');
    const isLainnya = key === 'lainnya' && (page === 'unit-usaha' || page === 'informasi');
    b.classList.toggle('active', key === page || isLainnya);
  });

  hideNotif();
  closeAdminMenu();
  if (!opts || !opts.skipHash) {
    if (window.location.hash !== '#' + page) history.pushState(null, '', '#' + page);
  }
  if (!opts || !opts.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });

  await ensurePageLoaded(page);
  if (page === 'produk' && !hasLoadedProduk && !(opts && opts.skipFetch)) muatProduk();
}

async function showAdminPanel(jenis) {
  Object.values(PAGE_MAP).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const routeKey = jenis === 'kasir' ? 'kelola' : 'laporan';
  const activeEl = document.getElementById(PAGE_MAP[routeKey]);
  if (activeEl) activeEl.classList.remove('hidden');
  document.querySelectorAll('.hnav-link').forEach(a => a.classList.remove('active'));
  document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
  currentRoute = routeKey;
  hideNotif();
  if (window.location.hash !== '#' + currentRoute) history.pushState(null, '', '#' + currentRoute);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const ok = await ensurePageLoaded(routeKey);
  if (!ok) return;

  if (jenis === 'kasir') {
    muatProduk();
    muatRiwayatStokKelola();
  } else {
    muatLaporan();
  }
}

function scrollToKontak() {
  document.getElementById('siteFooter').scrollIntoView({ behavior: 'smooth' });
}

async function navigateToCategory(kat) {
  quickStockOnly = false;
  pendingCategoryFilter = kat;
  await navigateTo('produk');
  const cariEl = document.getElementById('cariProduk');
  const katEl = document.getElementById('filterKat');
  const sortEl = document.getElementById('sortProduk');
  if (cariEl) cariEl.value = '';
  if (sortEl) sortEl.value = '';
  if (katEl && [...katEl.options].some(o => o.value === kat)) {
    katEl.value = kat;
    pendingCategoryFilter = '';
  }
  updateFilterControls();
  renderKatalog(true);
}

// ---- ADMIN MENU, SESI & MODAL PIN ----
function syncAdminSessionUI() {
  const active = Boolean(pinKasir || pinLaporan);
  document.getElementById('adminSessionDot').classList.toggle('hidden', !active);
  document.getElementById('adminDropdownLockWrap').classList.toggle('hidden', !active);
  document.getElementById('sheetLockWrap').classList.toggle('hidden', !active);
}

function resetIdleTimer() {
  if (idleTimer) clearTimeout(idleTimer);
  if (!pinKasir && !pinLaporan) return;
  idleTimer = setTimeout(() => {
    kunciSesiAdmin('Sesi admin otomatis dikunci setelah 30 menit tidak aktif.');
  }, SESSION_IDLE_MS);
}

function kunciSesiAdmin(reason) {
  pinKasir = '';
  pinLaporan = '';
  if (idleTimer) clearTimeout(idleTimer);
  syncAdminSessionUI();
  if (currentRoute === 'kelola' || currentRoute === 'laporan') {
    navigateTo('beranda');
  }
  showNotif(reason || 'Sesi admin telah dikunci.', 'success');
}

function toggleAdminMenu(e) {
  if (e) e.stopPropagation();
  const dd = document.getElementById('adminDropdown');
  const btn = document.getElementById('headerAdminBtn');
  const open = dd.classList.toggle('hidden') === false;
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function closeAdminMenu() {
  const dd = document.getElementById('adminDropdown');
  const btn = document.getElementById('headerAdminBtn');
  if (dd) dd.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

async function pilihMenu(jenis) {
  if (jenis === 'kasir' && pinKasir) { resetIdleTimer(); return showAdminPanel('kasir'); }
  if (jenis === 'laporan' && pinLaporan) { resetIdleTimer(); return showAdminPanel('laporan'); }
  openPinModal(jenis);
}

function openPinModal(jenis) {
  pendingPinTarget = jenis;
  const label = jenis === 'kasir' ? 'Kelola Toko' : 'Laporan & Grafik';
  document.getElementById('pinModalTitle').textContent = 'Verifikasi PIN — ' + label;
  document.getElementById('pinModalDesc').textContent = 'Masukkan PIN pengelola untuk mengakses ' + label + '.';
  const inp = document.getElementById('pinInput');
  inp.value = '';
  inp.type = 'password';
  document.getElementById('togglePinBtn').innerHTML = lucideIcon('eye', 17);
  document.getElementById('pinErrorMsg').classList.add('hidden');
  document.getElementById('pinSubmitBtn').disabled = false;
  document.getElementById('pinSubmitBtn').textContent = 'Verifikasi & Masuk';
  document.getElementById('pinModalBackdrop').classList.remove('hidden');
  document.getElementById('pinModal').classList.remove('hidden');
  document.body.classList.add('modal-open');
  setTimeout(() => inp.focus(), 60);
}

function closePinModal() {
  document.getElementById('pinModalBackdrop').classList.add('hidden');
  document.getElementById('pinModal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  pendingPinTarget = '';
}

function togglePinVisibility() {
  const inp = document.getElementById('pinInput');
  const btn = document.getElementById('togglePinBtn');
  if (inp.type === 'password') {
    inp.type = 'text';
    btn.innerHTML = lucideIcon('eye-off', 17);
  } else {
    inp.type = 'password';
    btn.innerHTML = lucideIcon('eye', 17);
  }
}

async function submitPinModal(e) {
  e.preventDefault();
  if (isCheckingPin || !pendingPinTarget) return;
  const pin = document.getElementById('pinInput').value.trim();
  const errEl = document.getElementById('pinErrorMsg');
  const btn = document.getElementById('pinSubmitBtn');
  if (!pin) {
    errEl.textContent = 'PIN wajib diisi.';
    errEl.classList.remove('hidden');
    return;
  }

  isCheckingPin = true;
  btn.disabled = true;
  btn.textContent = 'Memverifikasi...';
  errEl.classList.add('hidden');

  try {
    const res = await apiPost('cekPin', { pin, jenis: pendingPinTarget });
    if (!res || !res.ok || !res.valid) {
      errEl.textContent = (res && res.msg) || 'Akses ditolak: PIN tidak valid.';
      errEl.classList.remove('hidden');
      return;
    }
    const target = pendingPinTarget;
    if (target === 'kasir') pinKasir = pin;
    if (target === 'laporan') pinLaporan = pin;
    syncAdminSessionUI();
    resetIdleTimer();
    closePinModal();
    showAdminPanel(target);
  } catch (err) {
    errEl.textContent = (err && err.message) || 'Gagal memverifikasi PIN. Periksa koneksi.';
    errEl.classList.remove('hidden');
  } finally {
    isCheckingPin = false;
    btn.disabled = false;
    btn.textContent = 'Verifikasi & Masuk';
  }
}

function openConfirmModal(title, desc, okLabel) {
  return new Promise(resolve => {
    confirmResolver = resolve;
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmDesc').textContent = desc;
    document.getElementById('confirmOkBtn').textContent = okLabel || 'Ya, Hapus';
    document.getElementById('confirmModalBackdrop').classList.remove('hidden');
    document.getElementById('confirmModal').classList.remove('hidden');
    document.body.classList.add('modal-open');
  });
}

function resolveConfirmModal(ok) {
  document.getElementById('confirmModalBackdrop').classList.add('hidden');
  document.getElementById('confirmModal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (confirmResolver) {
    const fn = confirmResolver;
    confirmResolver = null;
    fn(Boolean(ok));
  }
}

// ---- MOBILE BOTTOM SHEET ----
function openMoreSheet() {
  document.getElementById('moreSheetBackdrop').classList.remove('hidden');
  document.getElementById('moreSheet').classList.remove('hidden');
  document.getElementById('bnavLainnya').setAttribute('aria-expanded', 'true');
  document.body.classList.add('modal-open');
}

function closeMoreSheet() {
  document.getElementById('moreSheetBackdrop').classList.add('hidden');
  document.getElementById('moreSheet').classList.add('hidden');
  document.getElementById('bnavLainnya').setAttribute('aria-expanded', 'false');
  document.body.classList.remove('modal-open');
}

// ---- RENDER HALAMAN STATIS (UNIT USAHA, PENGELOLA, INFORMASI) ----
function renderUnitUsaha() {
  const preview = document.getElementById('berandaUnitGrid');
  const full = document.getElementById('unitUsahaGrid');

  if (preview) {
    const activeUnit = UNIT_USAHA_DATA.find(u => u.status === 'on-progress');
    const upcomingUnits = UNIT_USAHA_DATA.filter(u => u.status !== 'on-progress');
    const prodMeta = hasLoadedProduk
      ? `${allProduk.length} produk tercatat di katalog digital`
      : 'Terintegrasi dengan katalog harga & stok digital';

    const spotlightHtml = activeUnit ? `
      <article class="unit-spotlight-card">
        <div class="unit-spotlight-main">
          <div class="unit-spotlight-icon">${lucideIcon(activeUnit.icon, 22)}</div>
          <div class="unit-spotlight-copy">
            <div class="unit-spotlight-head">
              <strong>${esc(activeUnit.nama)}</strong>
              <span class="unit-status-badge ${activeUnit.status}">${esc(activeUnit.statusLabel)}</span>
            </div>
            <p>${esc(activeUnit.deskripsi)}</p>
            <span class="unit-spotlight-meta">${esc(prodMeta)}</span>
          </div>
        </div>
        ${activeUnit.ctaPage ? `<button type="button" class="btn btn-primary btn-sm unit-spotlight-cta" onclick="navigateTo('${activeUnit.ctaPage}')">${esc(activeUnit.ctaLabel)} ${lucideIcon('arrow-right', 15)}</button>` : ''}
      </article>
    ` : '';

    const upcomingHtml = upcomingUnits.length ? `
      <div class="unit-upcoming-wrap">
        <div class="unit-upcoming-label">Rencana Unit Berikutnya (Coming Soon)</div>
        <div class="unit-upcoming-strip">
          ${upcomingUnits.map(u => `
            <button type="button" class="unit-chip-card" onclick="navigateTo('unit-usaha')">
              <span class="unit-chip-icon">${lucideIcon(u.icon, 16)}</span>
              <span class="unit-chip-name">${esc(u.nama)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    preview.innerHTML = `<div class="unit-preview-compact">${spotlightHtml}${upcomingHtml}</div>`;
  }

  if (full) {
    full.innerHTML = UNIT_USAHA_DATA.map(u => {
      const isActive = u.status === 'on-progress';
      const dynCount = isActive && hasLoadedProduk ? `<p style="font-size:12px;color:var(--success-text);font-weight:600;margin:0 0 10px;">${allProduk.length} produk tercatat di katalog digital</p>` : '';
      return `
        <article class="unit-card${isActive ? ' active-unit' : ''}">
          <div class="unit-visual">
            <div class="unit-visual-icon">${lucideIcon(u.icon, 24)}</div>
            <span class="unit-index">${esc(u.no)}</span>
          </div>
          <div class="unit-body">
            <span class="unit-status-badge ${u.status}">
              <span class="unit-status-dot ${u.status}"></span>
              ${esc(u.statusLabel)}
            </span>
            <h3>${esc(u.nama)}</h3>
            <p>${esc(u.deskripsi)}</p>
            ${dynCount}
            <ul class="unit-activities">
              ${u.aktivitas.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
            ${u.ctaPage ? `<div class="unit-foot"><button type="button" class="btn btn-primary btn-sm btn-block" onclick="navigateTo('${u.ctaPage}')">${esc(u.ctaLabel)} ${lucideIcon('arrow-right', 15)}</button></div>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }
}

function teamAvatarHtml(p) {
  const fotoSafe = safeUrl(p.foto);
  const cls = `team-avatar${p.lead ? ' lead' : ''}${fotoSafe ? ' has-photo' : ''}`;
  if (fotoSafe) {
    return `<div class="${cls}"><img src="${esc(fotoSafe)}" alt="Foto ${esc(p.nama)}" data-inisial="${esc(p.inisial)}" loading="lazy" decoding="async" onerror="handleTeamPhotoError(this)"></div>`;
  }
  return `<div class="${cls}" aria-hidden="true">${esc(p.inisial)}</div>`;
}

function renderPengelola() {
  const pengurusEl = document.getElementById('pengurusGrid');
  const pengawasEl = document.getElementById('pengawasGrid');
  const manajerEl = document.getElementById('manajerGrid');

  if (pengurusEl) {
    pengurusEl.innerHTML = PENGURUS_DATA.map(p => `
      <article class="team-card">
        ${teamAvatarHtml(p)}
        <div class="team-info">
          <div class="team-role">${esc(p.jabatan)}</div>
          <div class="team-name">${esc(p.nama)}</div>
          <div class="team-group">Pengurus Koperasi</div>
        </div>
      </article>
    `).join('');
  }
  if (pengawasEl) {
    pengawasEl.innerHTML = PENGAWAS_DATA.map(p => `
      <article class="team-card">
        ${teamAvatarHtml(p)}
        <div class="team-info">
          <div class="team-role neutral">${esc(p.jabatan)}</div>
          <div class="team-name">${esc(p.nama)}</div>
          <div class="team-group">Badan Pengawas</div>
        </div>
      </article>
    `).join('');
  }
  if (manajerEl) {
    manajerEl.innerHTML = MANAJER_DATA.map(p => `
      <article class="team-card${p.comingSoon ? ' is-coming-soon' : ''}">
        ${teamAvatarHtml(p)}
        <div class="team-info">
          <div class="team-role${p.comingSoon ? ' neutral' : ''}">${esc(p.jabatan)}</div>
          <div class="team-name${p.comingSoon ? ' coming-soon-text' : ''}">${esc(p.nama)}</div>
          <div class="team-group">${p.comingSoon ? 'Segera Hadir' : 'Operasional Harian Koperasi'}</div>
        </div>
      </article>
    `).join('');
  }
}

function renderInformasiTabs() {
  const tabsEl = document.getElementById('infoFilterTabs');
  const contentEl = document.getElementById('infoContentArea');
  if (!tabsEl || !contentEl) return;

  tabsEl.innerHTML = INFO_CATEGORIES.map(cat => `
    <button type="button" role="tab" aria-selected="${activeInfoCat === cat}" class="info-tab-btn${activeInfoCat === cat ? ' active' : ''}" onclick="selectInfoCategory('${esc(cat)}')">${esc(cat)}</button>
  `).join('');

  const label = activeInfoCat === 'Semua' ? 'publikasi' : activeInfoCat.toLowerCase();
  contentEl.innerHTML = `
    <div class="empty-gallery" style="background:var(--surface); padding:44px 24px;">
      <div class="empty-gallery-icon">${lucideIcon('newspaper', 24)}</div>
      <h3>Belum Ada ${esc(activeInfoCat === 'Semua' ? 'Informasi & Kegiatan' : activeInfoCat)}</h3>
      <p style="max-width:46ch; margin:0 auto;">Saat ini belum ada ${esc(label)} resmi yang dipublikasikan. Pengumuman, berita kegiatan, dokumentasi, program kerja, dan agenda KDKMP Taman Endah akan ditampilkan di halaman ini setelah tersedia.</p>
    </div>
  `;
}

function selectInfoCategory(cat) {
  activeInfoCat = cat;
  renderInformasiTabs();
}

// ---- KATALOG PRODUK & BERANDA DINAMIS ----
function productCardHtml(p) {
  const katLabel = String(p.kategori || 'Non Subsidi').trim();
  const isHabis = (Number(p.stok) || 0) <= 0;
  const fotoSafe = safeUrl(p.foto);
  const badgeCls = 'prod-badge' + getKatBadgeClass(katLabel);
  const imgContent = fotoSafe
    ? `<img class="prod-img" src="${esc(fotoSafe)}" alt="${esc(p.nama)}" loading="lazy" decoding="async" onerror="handleImgError(this)">`
    : `<div class="prod-placeholder">${PLACEHOLDER_SVG}<span>Belum ada foto</span></div>`;

  return `
    <article class="prod-card${isHabis ? ' is-out' : ''}" role="button" tabindex="0" aria-label="Lihat detail ${esc(p.nama)}" onclick="openProductDetailById('${esc(p.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProductDetailById('${esc(p.id)}');}">
      <div class="prod-img-wrap${fotoSafe ? '' : ' no-img'}">
        ${imgContent}
        <span class="${badgeCls}">${esc(katLabel)}</span>
      </div>
      <div class="prod-body">
        <h3 class="prod-name" title="${esc(p.nama)}">${esc(p.nama)}</h3>
        <div class="prod-price">${rp(p.harga)}</div>
        <div class="prod-stock-row">
          ${stokPillHtml(p.stok, false)}
          <span class="prod-detail-cue">Detail &rsaquo;</span>
        </div>
      </div>
    </article>
  `;
}

function openProductDetailById(id) {
  const p = allProduk.find(x => String(x.id) === String(id));
  if (!p) return;
  const katLabel = String(p.kategori || 'Non Subsidi').trim();
  const fotoSafe = safeUrl(p.foto);

  document.getElementById('pmImgWrap').innerHTML = fotoSafe
    ? `<img src="${esc(fotoSafe)}" alt="${esc(p.nama)}" onerror="handleImgError(this)">`
    : `<div class="prod-placeholder">${PLACEHOLDER_SVG}<span>Foto belum tersedia</span></div>`;
  document.getElementById('pmBadges').innerHTML = `<span class="prod-badge inline${getKatBadgeClass(katLabel)}">${esc(katLabel)}</span>`;
  document.getElementById('pmTitle').textContent = p.nama;
  document.getElementById('pmPrice').textContent = rp(p.harga);
  document.getElementById('pmStock').innerHTML = stokPillHtml(p.stok, false);
  document.getElementById('pmId').textContent = p.id || '-';
  document.getElementById('pmKategori').textContent = katLabel;
  document.getElementById('pmWaBtn').onclick = () => {
    bukaWA(`Halo Admin KDKMP Taman Endah, saya ingin menanyakan ketersediaan produk "${p.nama}" (Kode: ${p.id}, Harga katalog: ${rp(p.harga)}).`);
  };

  document.getElementById('productModalBackdrop').classList.remove('hidden');
  document.getElementById('productModal').classList.remove('hidden');
  document.body.classList.add('modal-open');
}

function closeProductModal() {
  document.getElementById('productModalBackdrop').classList.add('hidden');
  document.getElementById('productModal').classList.add('hidden');
  document.body.classList.remove('modal-open');
}

function renderBerandaDynamic() {
  const totalEl = document.getElementById('statProdukTotal');
  const availEl = document.getElementById('statProdukTersedia');
  const katGrid = document.getElementById('berandaKategoriGrid');
  const prodGrid = document.getElementById('berandaProdukGrid');

  if (!hasLoadedProduk) {
    if (katGrid) {
      katGrid.innerHTML = DEFAULT_KATEGORI.map(k => {
        const extraCls = isSubsidiCat(k) ? ' is-subsidi' : (isUmkmCat(k) ? ' is-umkm' : '');
        return `
          <button type="button" class="cat-card${extraCls}" onclick="navigateToCategory('${esc(k)}')">
            <div class="cat-card-icon">${lucideIcon(getKatIcon(k), 18)}</div>
            <strong>Produk ${esc(k)}</strong>
            <span>Lihat produk kategori ini</span>
          </button>
        `;
      }).join('');
    }
    if (prodGrid) {
      prodGrid.innerHTML = Array.from({ length: 4 }, () => `
        <div class="skeleton-card" aria-hidden="true">
          <div class="skel-block skel-img"></div>
          <div class="skel-body">
            <div class="skel-block skel-line"></div>
            <div class="skel-block skel-line w-85"></div>
            <div class="skel-block skel-line w-55"></div>
            <div class="skel-block skel-line w-40"></div>
          </div>
        </div>
      `).join('');
    }
    return;
  }

  const tersedia = allProduk.filter(p => (Number(p.stok) || 0) > 0).length;
  if (totalEl) totalEl.textContent = allProduk.length;
  if (availEl) availEl.textContent = `${tersedia} stok tersedia saat ini`;

  const counts = {};
  allProduk.forEach(p => {
    const k = String(p.kategori || 'Non Subsidi').trim();
    counts[k] = (counts[k] || 0) + 1;
  });
  const katList = [...new Set([...DEFAULT_KATEGORI, ...Object.keys(counts)])]
    .sort((a, b) => getKatOrder(a) - getKatOrder(b) || a.localeCompare(b, 'id'));
  if (katGrid) {
    katGrid.innerHTML = katList.map(k => {
      const jml = counts[k] || 0;
      const extraCls = isSubsidiCat(k) ? ' is-subsidi' : (isUmkmCat(k) ? ' is-umkm' : '');
      const labelJml = jml > 0 ? `${jml} produk terdaftar` : 'Belum ada produk';
      return `
        <button type="button" class="cat-card${extraCls}" onclick="navigateToCategory('${esc(k)}')">
          <div class="cat-card-icon">${lucideIcon(getKatIcon(k), 18)}</div>
          <strong>${esc(k)}</strong>
          <span>${labelJml}</span>
        </button>
      `;
    }).join('');
  }

  if (prodGrid) {
    prodGrid.setAttribute('aria-busy', 'false');
    const featured = [...allProduk].sort((a, b) => getKatalogRank(a) - getKatalogRank(b)).slice(0, 8);
    prodGrid.innerHTML = featured.length
      ? featured.map(productCardHtml).join('')
      : '<div class="state-box"><p class="state-title">Belum ada data produk</p><p class="state-desc">Produk akan tampil setelah diinput melalui portal pengelola.</p></div>';
  }
}

function renderQuickChips() {
  const wrap = document.getElementById('catalogChips');
  const filterKatEl = document.getElementById('filterKat');
  if (!wrap || !filterKatEl) return;
  const activeKat = filterKatEl.value;
  const katSet = [...new Set(allProduk.map(p => String(p.kategori || 'Non Subsidi').trim()))];
  const baseKats = [...new Set([...DEFAULT_KATEGORI, ...katSet])]
    .sort((a, b) => getKatOrder(a) - getKatOrder(b) || a.localeCompare(b, 'id'));

  let html = `<button type="button" class="filter-chip${!activeKat && !quickStockOnly ? ' active' : ''}" onclick="selectQuickChip('all')">Semua</button>`;
  baseKats.forEach(k => {
    html += `<button type="button" class="filter-chip${activeKat === k && !quickStockOnly ? ' active' : ''}" onclick="selectQuickChip('${esc(k)}')">${esc(k)}</button>`;
  });
  html += `<button type="button" class="filter-chip${quickStockOnly ? ' active' : ''}" onclick="selectQuickChip('__avail__')">Stok Tersedia</button>`;
  wrap.innerHTML = html;
}

function selectQuickChip(val) {
  const filterKatEl = document.getElementById('filterKat');
  if (val === 'all') {
    quickStockOnly = false;
    if (filterKatEl) filterKatEl.value = '';
  } else if (val === '__avail__') {
    quickStockOnly = !quickStockOnly;
  } else {
    quickStockOnly = false;
    if (filterKatEl) filterKatEl.value = val;
  }
  updateFilterControls();
  renderKatalog(true);
}

function renderSkeleton() {
  const grid = document.getElementById('katalog-grid');
  const infoEl = document.getElementById('katalogInfo');
  const pagEl = document.getElementById('pagination');
  if (infoEl) infoEl.textContent = 'Memuat daftar produk...';
  if (pagEl) pagEl.classList.add('hidden');
  if (!grid) return;
  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML = Array.from({ length: 8 }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skel-block skel-img"></div>
      <div class="skel-body">
        <div class="skel-block skel-line"></div>
        <div class="skel-block skel-line w-85"></div>
        <div class="skel-block skel-line w-55"></div>
        <div class="skel-block skel-line w-40"></div>
      </div>
    </div>
  `).join('');
}

function renderErrorState(detail) {
  const errHtml = `
    <div class="state-box">
      <p class="state-title">Data produk belum dapat dimuat</p>
      <p class="state-desc">${esc(detail || 'Terjadi gangguan koneksi saat mengambil data dari spreadsheet.')}</p>
      <button type="button" class="state-btn" onclick="muatProduk()">Coba Lagi</button>
    </div>
  `;
  const infoEl = document.getElementById('katalogInfo');
  const pagEl = document.getElementById('pagination');
  const grid = document.getElementById('katalog-grid');
  if (infoEl) infoEl.textContent = 'Gagal memuat produk';
  if (pagEl) pagEl.classList.add('hidden');
  if (grid) {
    grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = errHtml;
  }
  const bp = document.getElementById('berandaProdukGrid');
  if (bp) {
    bp.setAttribute('aria-busy', 'false');
    bp.innerHTML = errHtml;
  }
}

function applyProdukOptions() {
  const katSet = [...new Set(allProduk.map(p => String(p.kategori || 'Non Subsidi').trim()))];
  const mergedKats = [...new Set([...DEFAULT_KATEGORI, ...katSet])]
    .sort((a, b) => getKatOrder(a) - getKatOrder(b) || a.localeCompare(b, 'id'));
  const katOptions = '<option value="">Semua Kategori</option>' + mergedKats.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');

  const filterKatEl = document.getElementById('filterKat');
  if (filterKatEl) {
    const prevKat = filterKatEl.value;
    filterKatEl.innerHTML = katOptions;
    if (pendingCategoryFilter && mergedKats.includes(pendingCategoryFilter)) {
      filterKatEl.value = pendingCategoryFilter;
      pendingCategoryFilter = '';
    } else if (prevKat && mergedKats.includes(prevKat)) {
      filterKatEl.value = prevKat;
    }
  }

  const kasirKatEl = document.getElementById('kasirKatFilter');
  if (kasirKatEl) {
    const prevKasirKat = kasirKatEl.value;
    kasirKatEl.innerHTML = katOptions;
    if (prevKasirKat && mergedKats.includes(prevKasirKat)) kasirKatEl.value = prevKasirKat;
  }

  const datalistEl = document.getElementById('katDatalist');
  if (datalistEl) {
    datalistEl.innerHTML = mergedKats.map(k => `<option value="${esc(k)}"></option>`).join('');
  }
}

function applyProdukData(data) {
  allProduk = Array.isArray(data) ? data : [];
  lastProdukSignature = JSON.stringify(allProduk);

  applyProdukOptions();
  updateFilterControls();
  renderBerandaDynamic();
  renderUnitUsaha();
  renderKatalog(false);
  renderCariKasir();
  renderCariRestock();
  renderKelolaProdukList();
  renderCariOpname();
  syncOpnameSelectedBox();
}

async function muatProduk() {
  if (!hasLoadedProduk) {
    const cached = readProdukCache();
    if (cached) {
      hasLoadedProduk = true;
      lastProdukError = '';
      lastProdukSavedAt = cached.savedAt;
      applyProdukData(cached.data);
      setSyncStatus('syncing', formatSyncTime(cached.savedAt));
    } else {
      renderSkeleton();
      renderBerandaDynamic();
      setSyncStatus('clear');
    }
  } else {
    setSyncStatus('syncing', formatSyncTime(lastProdukSavedAt));
  }

  const reqId = ++produkFetchSeq;
  try {
    const data = await apiGetProduk();
    if (reqId !== produkFetchSeq) return;
    const now = Date.now();
    const changed = !hasLoadedProduk || JSON.stringify(data) !== lastProdukSignature;
    hasLoadedProduk = true;
    lastProdukError = '';
    lastProdukSavedAt = now;
    writeProdukCache(data, now);
    if (changed) applyProdukData(data);
    setSyncStatus('fresh', formatSyncTime(now));
  } catch (err) {
    if (reqId !== produkFetchSeq) return;
    if (!hasLoadedProduk) {
      lastProdukError = (err && err.message) || '';
      setSyncStatus('clear');
      renderErrorState(lastProdukError);
    } else {
      setSyncStatus('offline', formatSyncTime(lastProdukSavedAt));
    }
  }
}

function updateFilterControls() {
  const cariEl = document.getElementById('cariProduk');
  const katEl = document.getElementById('filterKat');
  const sortEl = document.getElementById('sortProduk');
  const clearBtn = document.getElementById('clearSearchBtn');
  const resetBtn = document.getElementById('btnResetFilter');
  if (!cariEl || !katEl || !sortEl) return;
  const q = cariEl.value.trim();
  const kat = katEl.value;
  const sort = sortEl.value;
  if (clearBtn) clearBtn.classList.toggle('hidden', !q);
  if (resetBtn) resetBtn.disabled = !(q || kat || sort || quickStockOnly);
  renderQuickChips();
}

function onFilterChange() {
  updateFilterControls();
  renderKatalog(true);
}

function clearSearch() {
  const input = document.getElementById('cariProduk');
  if (!input) return;
  input.value = '';
  input.focus();
  onFilterChange();
}

function resetFilter() {
  quickStockOnly = false;
  pendingCategoryFilter = '';
  const cariEl = document.getElementById('cariProduk');
  const katEl = document.getElementById('filterKat');
  const sortEl = document.getElementById('sortProduk');
  if (cariEl) cariEl.value = '';
  if (katEl) katEl.value = '';
  if (sortEl) sortEl.value = '';
  updateFilterControls();
  renderKatalog(true);
}

function renderKatalog(resetPage) {
  if (resetPage) currentPage = 1;
  const cariEl = document.getElementById('cariProduk');
  const katEl = document.getElementById('filterKat');
  const sortEl = document.getElementById('sortProduk');
  const grid = document.getElementById('katalog-grid');
  const pagEl = document.getElementById('pagination');
  const infoEl = document.getElementById('katalogInfo');
  if (!grid || !pagEl || !infoEl || !cariEl || !katEl || !sortEl) return;

  const q = cariEl.value.trim().toLowerCase();
  const kat = katEl.value;
  const sort = sortEl.value;
  const hasActiveFilter = Boolean(q || kat || sort || quickStockOnly);

  let filtered = allProduk.filter(p => {
    const nama = String(p.nama || '').toLowerCase();
    const k = String(p.kategori || 'Non Subsidi').trim();
    const stokOk = !quickStockOnly || (Number(p.stok) || 0) > 0;
    return (!kat || k === kat) && nama.includes(q) && stokOk;
  });

  filtered.sort((a, b) => {
    const rankDiff = getKatalogRank(a) - getKatalogRank(b);
    if (rankDiff !== 0) return rankDiff;
    if (sort === 'murah') return (Number(a.harga) || 0) - (Number(b.harga) || 0);
    if (sort === 'mahal') return (Number(b.harga) || 0) - (Number(a.harga) || 0);
    if (sort === 'az') return String(a.nama || '').localeCompare(String(b.nama || ''), 'id');
    if (sort === 'za') return String(b.nama || '').localeCompare(String(a.nama || ''), 'id');
    if (sort === 'stok') return (Number(b.stok) || 0) - (Number(a.stok) || 0);
    return 0;
  });

  grid.setAttribute('aria-busy', 'false');

  if (!filtered.length) {
    infoEl.textContent = '0 produk ditemukan';
    pagEl.classList.add('hidden');
    grid.innerHTML = `
      <div class="state-box">
        ${EMPTY_SVG}
        <p class="state-title">Produk tidak ditemukan</p>
        <p class="state-desc">${hasActiveFilter ? 'Coba kata kunci lain atau reset filter yang aktif.' : 'Belum ada data produk yang tersedia.'}</p>
        ${hasActiveFilter ? '<button type="button" class="state-btn" onclick="resetFilter()">Reset Filter</button>' : ''}
      </div>
    `;
    return;
  }

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  currentPage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const tampil = filtered.slice(start, start + PER_PAGE);

  infoEl.textContent = `Menampilkan ${start + 1}–${start + tampil.length} dari ${filtered.length} produk`;
  grid.innerHTML = tampil.map(productCardHtml).join('');
  renderPagination(totalPages);
}

function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items = [1];
  if (current > 3) items.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) items.push(i);
  if (current < total - 2) items.push('...');
  items.push(total);
  return items;
}

function renderPagination(totalPages) {
  const pagEl = document.getElementById('pagination');
  if (!pagEl) return;
  if (totalPages <= 1) {
    pagEl.classList.add('hidden');
    pagEl.innerHTML = '';
    return;
  }
  const items = getPageItems(currentPage, totalPages);
  let html = `<button type="button" class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="gantiHalaman(${currentPage - 1})">&lsaquo; Prev</button>`;
  items.forEach(item => {
    if (item === '...') html += '<span class="page-ellipsis">&hellip;</span>';
    else {
      const active = item === currentPage;
      html += `<button type="button" class="page-btn${active ? ' active' : ''}" ${active ? 'aria-current="page"' : ''} onclick="gantiHalaman(${item})">${item}</button>`;
    }
  });
  html += `<button type="button" class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="gantiHalaman(${currentPage + 1})">Next &rsaquo;</button>`;
  pagEl.innerHTML = html;
  pagEl.classList.remove('hidden');
}

function gantiHalaman(page) {
  currentPage = page;
  renderKatalog(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---- SUB-MENU KELOLA ----
function pilihSubKelola(sub) {
  ['penjualan', 'restock', 'produk', 'opname'].forEach(t => {
    const panel = document.getElementById('sub-' + t);
    const btn = document.getElementById('subbtn-' + t);
    if (panel) panel.classList.toggle('hidden', sub !== t);
    if (btn) {
      btn.classList.toggle('active', sub === t);
      btn.setAttribute('aria-selected', sub === t ? 'true' : 'false');
    }
  });
  hideNotif();
  resetIdleTimer();
  if (sub === 'restock' || sub === 'opname') muatRiwayatStokKelola();
}

async function muatRiwayatStokKelola() {
  if (!pinKasir) return;
  try {
    const res = await apiPost('getRiwayatStokKelola', { pin: pinKasir });
    if (!res || !res.ok) {
      if (res && String(res.msg || '').includes('PIN')) kunciSesiAdmin('PIN tidak valid atau sesi berakhir.');
      return;
    }
    riwayatKelola = Array.isArray(res.items) ? res.items : [];
    renderRiwayatListHTML('kelolaRiwayatStokList', riwayatKelola.slice(0, 10), 'Belum ada riwayat stok barang masuk atau penyesuaian.');
    renderRiwayatListHTML('opnameRiwayatList', riwayatKelola.filter(x => String(x.keterangan || '').startsWith('[OPNAME]')).slice(0, 10), 'Belum ada riwayat stok opname tercatat.');
  } catch (err) {
    const listEl = document.getElementById('kelolaRiwayatStokList');
    if (listEl) listEl.innerHTML = '<div class="muted-note">Gagal memuat riwayat terbaru.</div>';
  }
}

function renderRiwayatListHTML(elId, items, emptyMsg) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (!items || !items.length) { el.innerHTML = `<div class="muted-note">${esc(emptyMsg)}</div>`; return; }
  el.innerHTML = items.map(s => {
    const meta = [formatTanggalID(s.tanggal) + ' ' + s.waktu, s.stokSebelum + ' → ' + s.stokSesudah];
    if (s.keterangan) meta.push(s.keterangan);
    const isNeg = Number(s.qty) < 0;
    return `
      <div class="mini-row">
        <div style="min-width:0;flex:1;">
          <div class="mini-title">${esc(s.nama)}</div>
          <div class="mini-meta">${esc(meta.join(' • '))}</div>
        </div>
        <span class="${isNeg ? 'qty-out' : 'qty-in'}">${esc(Number(s.qty) > 0 ? '+' + s.qty : String(s.qty))}</span>
      </div>
    `;
  }).join('');
}

// KELOLA 1: PENJUALAN
function renderCariKasir() {
  const cariEl = document.getElementById('kasirCari');
  const katEl = document.getElementById('kasirKatFilter');
  const countEl = document.getElementById('kasirCountMeta');
  const box = document.getElementById('kasirHasilCari');
  if (!cariEl || !katEl || !countEl || !box) return;

  const q = (cariEl.value || '').toLowerCase().trim();
  const kat = katEl.value;
  const allMatched = allProduk
    .filter(p => {
      const k = String(p.kategori || 'Non Subsidi').trim();
      const txt = `${p.nama || ''} ${p.id || ''} ${k}`.toLowerCase();
      return (!kat || k === kat) && txt.includes(q);
    })
    .sort((a, b) => getKatOrder(a.kategori) - getKatOrder(b.kategori) || String(a.nama || '').localeCompare(String(b.nama || '')));
  kasirMatches = allMatched.slice(0, 40);
  countEl.textContent = allMatched.length ? `Menampilkan ${kasirMatches.length} dari ${allMatched.length} produk` : '0 produk cocok';
  box.innerHTML = kasirMatches.length ? kasirMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info">
        <div class="sr-title">${esc(p.nama)}</div>
        <div class="sr-sub"><span>${rp(p.harga)}</span>${stokPillHtml(p.stok, true)}</div>
      </div>
      <button type="button" class="sr-btn" ${p.stok <= 0 ? 'disabled' : ''} onclick="tambahKeKeranjangByIdx(${idx})">${p.stok <= 0 ? 'Habis' : '+ Tambah'}</button>
    </div>
  `).join('') : '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
}

function tambahKeKeranjangByIdx(idx) {
  const p = kasirMatches[idx];
  if (!p || p.stok <= 0) return;
  const exist = cart.find(x => x.id === p.id);
  if (exist) {
    if (exist.qty < p.stok) exist.qty += 1;
    else return showNotif(`Jumlah maksimal tercapai sesuai stok ${p.nama} (${p.stok}).`, 'error');
  } else {
    cart.push({ id: p.id, nama: p.nama, harga: Number(p.harga) || 0, stok: Number(p.stok) || 0, qty: 1 });
  }
  renderKeranjang();
}

function updateCartTotalsUI() {
  const totalEl = document.getElementById('cartTotal');
  const clearBtn = document.getElementById('btnKosongkanCart');
  const btn = document.getElementById('btnSimpanJual');
  if (!totalEl || !clearBtn || !btn) return;
  let grand = 0, totalItem = 0;
  cart.forEach(it => { const q = Number(it.qty) || 0; grand += it.harga * q; totalItem += q; });
  totalEl.textContent = rp(grand);
  clearBtn.disabled = !cart.length;
  btn.disabled = !cart.length || totalItem <= 0;
  btn.textContent = cart.length ? `Simpan Penjualan (${totalItem} item)` : 'Simpan Penjualan';
}

function ubahQty(idx, delta) {
  const item = cart[idx];
  if (!item) return;
  const n = (Number(item.qty) || 0) + delta;
  if (n <= 0) { cart.splice(idx, 1); return renderKeranjang(); }
  if (n > item.stok) return showNotif(`Stok ${item.nama} hanya tersedia ${item.stok}.`, 'error');
  item.qty = n;
  const inp = document.getElementById('cartQty-' + idx);
  const sub = document.getElementById('cartSub-' + idx);
  if (inp) inp.value = n;
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${n} = <strong>${rp(item.harga * n)}</strong>`;
  updateCartTotalsUI();
}

function ubahQtyKetik(idx, rawVal) {
  const item = cart[idx];
  if (!item) return;
  const num = rawVal === '' ? 0 : parseInt(rawVal, 10);
  item.qty = Number.isNaN(num) || num < 0 ? 0 : num;
  const sub = document.getElementById('cartSub-' + idx);
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${item.qty} = <strong>${rp(item.harga * item.qty)}</strong>`;
  updateCartTotalsUI();
}

function validasiQtyKetik(idx, el) {
  const item = cart[idx];
  if (!item) return;
  let num = parseInt(el.value, 10);
  if (Number.isNaN(num) || num < 1) num = 1;
  else if (num > item.stok) { num = item.stok; showNotif(`Stok ${item.nama} hanya tersedia ${item.stok}.`, 'error'); }
  item.qty = num;
  el.value = num;
  const sub = document.getElementById('cartSub-' + idx);
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${num} = <strong>${rp(item.harga * num)}</strong>`;
  updateCartTotalsUI();
}

function hapusItemCart(idx) { cart.splice(idx, 1); renderKeranjang(); }
function kosongkanCart() { if (cart.length) { cart = []; renderKeranjang(); } }

function renderKeranjang() {
  const el = document.getElementById('cartList');
  if (!el) return;
  if (!cart.length) { el.textContent = 'Belum ada produk dipilih.'; return updateCartTotalsUI(); }
  el.innerHTML = cart.map((it, idx) => `
    <div class="cart-item">
      <div style="flex:1;min-width:0;">
        <strong>${esc(it.nama)}</strong>
        <div id="cartSub-${idx}" style="font-size:11.5px;color:#64748b;font-variant-numeric:tabular-nums;">${rp(it.harga)} &times; ${it.qty} = <strong>${rp(it.harga * it.qty)}</strong></div>
      </div>
      <div class="qty-ctrl">
        <button type="button" class="qty-btn" onclick="ubahQty(${idx},-1)">-</button>
        <input type="number" id="cartQty-${idx}" class="qty-input" min="1" max="${it.stok}" value="${it.qty}" oninput="ubahQtyKetik(${idx},this.value)" onchange="validasiQtyKetik(${idx},this)">
        <button type="button" class="qty-btn" onclick="ubahQty(${idx},1)">+</button>
        <button type="button" class="del-btn" onclick="hapusItemCart(${idx})">&times;</button>
      </div>
    </div>
  `).join('');
  updateCartTotalsUI();
}

async function simpanJual() {
  if (!cart.length) return showNotif('Keranjang masih kosong.', 'error');
  const btn = document.getElementById('btnSimpanJual');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  try {
    const res = await apiPost('catatPenjualanMulti', {
      items: cart.map(x => ({ id: x.id, qty: x.qty })),
      metode: 'Tunai',
      catatan: document.getElementById('kasirCatatan').value,
      tglInput: document.getElementById('kasirTanggal').value,
      pin: pinKasir
    });
    if (!res.ok && String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      cart = [];
      document.getElementById('kasirCatatan').value = '';
      document.getElementById('kasirCari').value = '';
      renderKeranjang();
      muatProduk();
    } else updateCartTotalsUI();
  } catch (err) {
    updateCartTotalsUI();
    showNotif((err && err.message) || 'Gagal menyimpan penjualan.', 'error');
  }
}

// KELOLA 2: STOK MASUK
function renderCariRestock() {
  const cariEl = document.getElementById('restockCari');
  const countEl = document.getElementById('restockCountMeta');
  const box = document.getElementById('restockHasilCari');
  if (!cariEl || !countEl || !box) return;

  const q = (cariEl.value || '').toLowerCase().trim();
  const allMatched = allProduk
    .filter(p => `${p.nama || ''} ${p.id || ''} ${p.kategori || ''}`.toLowerCase().includes(q))
    .sort((a, b) => {
      const aP = a.stok <= 0 ? 0 : (a.stok <= 5 ? 1 : 2);
      const bP = b.stok <= 0 ? 0 : (b.stok <= 5 ? 1 : 2);
      return aP - bP || getKatOrder(a.kategori) - getKatOrder(b.kategori) || String(a.nama || '').localeCompare(String(b.nama || ''));
    });
  restockMatches = allMatched.slice(0, 40);
  countEl.textContent = allMatched.length ? `Menampilkan ${restockMatches.length} dari ${allMatched.length} produk (stok tipis/habis di atas)` : '0 produk cocok';
  box.innerHTML = restockMatches.length ? restockMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info">
        <div class="sr-title">${esc(p.nama)}</div>
        <div class="sr-sub"><span>${esc(p.id)}</span>${stokPillHtml(p.stok, true)}</div>
      </div>
      <button type="button" class="sr-btn" onclick="tambahRestockByIdx(${idx})">+ Pilih</button>
    </div>
  `).join('') : '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
}

function tambahRestockByIdx(idx) {
  const p = restockMatches[idx];
  if (!p) return;
  const exist = restockCart.find(x => x.id === p.id);
  if (exist) exist.qty = (Number(exist.qty) || 0) + 1;
  else restockCart.push({ id: p.id, nama: p.nama, stok: Number(p.stok) || 0, qty: 10 });
  renderRestockCart();
}

function updateRestockTotalsUI() {
  const sumEl = document.getElementById('restockCartSummary');
  const clearBtn = document.getElementById('btnKosongkanRestock');
  const btn = document.getElementById('btnSimpanRestock');
  if (!sumEl || !clearBtn || !btn) return;
  let totalUnit = 0;
  restockCart.forEach(it => totalUnit += (Number(it.qty) || 0));
  sumEl.textContent = totalUnit + ' unit';
  clearBtn.disabled = !restockCart.length;
  btn.disabled = !restockCart.length || totalUnit <= 0;
  btn.textContent = restockCart.length ? `Simpan Stok Masuk (${restockCart.length} produk • +${totalUnit})` : 'Simpan Stok Masuk';
}

function ubahRestockQtyKetik(idx, val) {
  const it = restockCart[idx];
  if (!it) return;
  const n = val === '' ? 0 : parseInt(val, 10);
  it.qty = Number.isNaN(n) || n < 0 ? 0 : n;
  const el = document.getElementById('restockAfter-' + idx);
  if (el) el.textContent = `${it.stok} → ${it.stok + it.qty} (+${it.qty})`;
  updateRestockTotalsUI();
}

function validasiRestockQtyKetik(idx, inp) {
  const it = restockCart[idx];
  if (!it) return;
  let n = parseInt(inp.value, 10);
  if (Number.isNaN(n) || n < 1) n = 1;
  it.qty = n;
  inp.value = n;
  const el = document.getElementById('restockAfter-' + idx);
  if (el) el.textContent = `${it.stok} → ${it.stok + n} (+${n})`;
  updateRestockTotalsUI();
}

function hapusRestockItem(idx) { restockCart.splice(idx, 1); renderRestockCart(); }
function kosongkanRestockCart() { if (restockCart.length) { restockCart = []; renderRestockCart(); } }

function renderRestockCart() {
  const el = document.getElementById('restockCartList');
  if (!el) return;
  if (!restockCart.length) { el.textContent = 'Belum ada produk dipilih.'; return updateRestockTotalsUI(); }
  el.innerHTML = restockCart.map((it, idx) => `
    <div class="cart-item">
      <div style="flex:1;min-width:0;">
        <strong>${esc(it.nama)}</strong>
        <div><span id="restockAfter-${idx}" class="preview-pill">${it.stok} → ${it.stok + it.qty} (+${it.qty})</span></div>
      </div>
      <div class="qty-ctrl">
        <input type="number" class="qty-input" min="1" value="${it.qty}" oninput="ubahRestockQtyKetik(${idx},this.value)" onchange="validasiRestockQtyKetik(${idx},this)">
        <button type="button" class="del-btn" onclick="hapusRestockItem(${idx})">&times;</button>
      </div>
    </div>
  `).join('');
  updateRestockTotalsUI();
}

async function simpanRestockMulti() {
  if (!restockCart.length) return showNotif('Pilih minimal 1 produk.', 'error');
  const btn = document.getElementById('btnSimpanRestock');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  try {
    const res = await apiPost('tambahStokMulti', {
      items: restockCart.map(x => ({ id: x.id, qty: x.qty })),
      tglInput: document.getElementById('restockTanggal').value,
      keterangan: document.getElementById('restockKet').value,
      pin: pinKasir
    });
    if (!res.ok && String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      restockCart = [];
      document.getElementById('restockKet').value = '';
      document.getElementById('restockCari').value = '';
      renderRestockCart();
      muatProduk();
      muatRiwayatStokKelola();
    } else updateRestockTotalsUI();
  } catch (err) {
    updateRestockTotalsUI();
    showNotif((err && err.message) || 'Gagal menyimpan stok masuk.', 'error');
  }
}

// KELOLA 3: KELOLA PRODUK
function updateFotoPreview() {
  const inp = document.getElementById('prodFoto');
  const prev = document.getElementById('prodFotoPreview');
  if (!inp || !prev) return;
  const url = safeUrl(inp.value.trim());
  prev.innerHTML = url ? `<img src="${esc(url)}" alt="Pratinjau foto" onerror="handleMiniImgError(this)">` : PLACEHOLDER_SVG;
}

function resetFormProduk() {
  prodEditId = '';
  document.getElementById('prodFormTitle').textContent = 'Tambah Produk Baru';
  document.getElementById('prodEditModeBadge').classList.add('hidden');
  document.getElementById('prodId').value = '';
  document.getElementById('prodId').disabled = false;
  document.getElementById('prodNama').value = '';
  document.getElementById('prodKategori').value = 'Non Subsidi';
  document.getElementById('prodHarga').value = '';
  document.getElementById('prodStokAwal').value = '0';
  document.getElementById('prodStokWrap').classList.remove('hidden');
  document.getElementById('prodEditStokNote').classList.add('hidden');
  document.getElementById('prodFoto').value = '';
  document.getElementById('btnBatalEditProd').classList.add('hidden');
  document.getElementById('btnSimpanProd').textContent = 'Tambah Produk';
  updateFotoPreview();
}

function mulaiEditProdukByIdx(idx) {
  const p = kelolaProdMatches[idx];
  if (!p) return;
  prodEditId = p.id;
  document.getElementById('prodFormTitle').textContent = 'Edit Produk: ' + p.nama;
  document.getElementById('prodEditModeBadge').classList.remove('hidden');
  document.getElementById('prodId').value = p.id;
  document.getElementById('prodId').disabled = true;
  document.getElementById('prodNama').value = p.nama;
  document.getElementById('prodKategori').value = p.kategori;
  document.getElementById('prodHarga').value = p.harga;
  document.getElementById('prodStokWrap').classList.add('hidden');
  document.getElementById('prodEditStokNote').classList.remove('hidden');
  document.getElementById('prodFoto').value = p.foto || '';
  document.getElementById('btnBatalEditProd').classList.remove('hidden');
  document.getElementById('btnSimpanProd').textContent = 'Simpan Perubahan';
  updateFotoPreview();
  document.getElementById('sub-produk').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function simpanFormProduk() {
  const nama = document.getElementById('prodNama').value.trim();
  const kategori = document.getElementById('prodKategori').value.trim() || 'Non Subsidi';
  const hargaRaw = document.getElementById('prodHarga').value;
  const harga = Number(hargaRaw);
  const rawFoto = document.getElementById('prodFoto').value.trim();
  const foto = rawFoto ? safeUrl(rawFoto) : '';
  const stokRaw = document.getElementById('prodStokAwal').value;

  if (!nama) return showNotif('Nama produk wajib diisi.', 'error');
  if (hargaRaw === '' || !Number.isFinite(harga) || harga < 0) return showNotif('Masukkan harga jual yang valid.', 'error');
  if (rawFoto && !foto) return showNotif('URL foto harus diawali https:// atau http://.', 'error');

  const isEdit = Boolean(prodEditId);
  const btn = document.getElementById('btnSimpanProd');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await apiPost('simpanProduk', {
      data: { isEdit, id: isEdit ? prodEditId : document.getElementById('prodId').value.trim(), nama, kategori, harga, stok: isEdit ? 0 : (stokRaw === '' ? 0 : parseInt(stokRaw, 10)), foto },
      pin: pinKasir
    });
    btn.disabled = false;
    if (!res.ok) {
      btn.textContent = isEdit ? 'Simpan Perubahan' : 'Tambah Produk';
      if (String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
      return showNotif(res.msg || 'Gagal menyimpan produk.', 'error');
    }
    showNotif(res.msg || 'Produk tersimpan.', 'success');
    resetFormProduk();
    muatProduk();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = isEdit ? 'Simpan Perubahan' : 'Tambah Produk';
    showNotif((err && err.message) || 'Gagal menyimpan produk.', 'error');
  }
}

async function hapusProdukByIdx(idx) {
  const p = kelolaProdMatches[idx];
  if (!p) return;
  const yakin = await openConfirmModal('Hapus Produk', `Hapus "${p.nama}" (ID: ${p.id}) dari katalog? Riwayat penjualan sebelumnya tetap aman.`, 'Ya, Hapus');
  if (!yakin) return;
  try {
    const res = await apiPost('hapusProduk', { idProduk: p.id, pin: pinKasir });
    if (!res.ok && String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      if (prodEditId === p.id) resetFormProduk();
      cart = cart.filter(x => x.id !== p.id);
      restockCart = restockCart.filter(x => x.id !== p.id);
      if (opnameSelectedId === p.id) { opnameSelectedId = ''; syncOpnameSelectedBox(); }
      renderKeranjang();
      renderRestockCart();
      muatProduk();
    }
  } catch (err) {
    showNotif((err && err.message) || 'Gagal menghapus produk.', 'error');
  }
}

function renderKelolaProdukList() {
  const cariEl = document.getElementById('kelolaProdCari');
  const countEl = document.getElementById('kelolaProdCount');
  const box = document.getElementById('kelolaProdList');
  if (!cariEl || !countEl || !box) return;

  const q = (cariEl.value || '').toLowerCase().trim();
  kelolaProdMatches = allProduk
    .filter(p => `${p.nama || ''} ${p.id || ''} ${p.kategori || ''}`.toLowerCase().includes(q))
    .sort((a, b) => getKatOrder(a.kategori) - getKatOrder(b.kategori) || String(a.nama || '').localeCompare(String(b.nama || '')));
  countEl.textContent = kelolaProdMatches.length + ' produk';
  if (!kelolaProdMatches.length) { box.innerHTML = '<div class="muted-note">Produk tidak ditemukan.</div>'; return; }
  box.innerHTML = kelolaProdMatches.map((p, idx) => {
    const f = safeUrl(p.foto);
    return `
      <div class="prod-manage-row">
        <div class="prod-manage-left">
          <div class="prod-mini-thumb">${f ? `<img src="${esc(f)}" alt="${esc(p.nama)}" onerror="handleMiniImgError(this)">` : PLACEHOLDER_SVG}</div>
          <div class="sr-info">
            <div class="sr-title">${esc(p.nama)}</div>
            <div class="sr-sub">
              <span>${esc(p.id)}</span>
              <span class="prod-badge inline${getKatBadgeClass(p.kategori)}">${esc(p.kategori)}</span>
              <strong>${rp(p.harga)}</strong>
              ${stokPillHtml(p.stok, true)}
            </div>
          </div>
        </div>
        <div class="prod-manage-actions">
          <button type="button" class="sr-btn secondary" onclick="mulaiEditProdukByIdx(${idx})">Edit</button>
          <button type="button" class="btn-hapus-trx" onclick="hapusProdukByIdx(${idx})">Hapus</button>
        </div>
      </div>
    `;
  }).join('');
}

// KELOLA 4: STOK OPNAME
function renderCariOpname() {
  const cariEl = document.getElementById('opnameCari');
  const countEl = document.getElementById('opnameCountMeta');
  const box = document.getElementById('opnameHasilCari');
  if (!cariEl || !countEl || !box) return;

  const q = (cariEl.value || '').toLowerCase().trim();
  const allMatched = allProduk
    .filter(p => `${p.nama || ''} ${p.id || ''} ${p.kategori || ''}`.toLowerCase().includes(q))
    .sort((a, b) => getKatOrder(a.kategori) - getKatOrder(b.kategori) || String(a.nama || '').localeCompare(String(b.nama || '')));
  opnameMatches = allMatched.slice(0, 40);
  countEl.textContent = allMatched.length ? `Menampilkan ${opnameMatches.length} dari ${allMatched.length} produk` : '0 produk cocok';
  box.innerHTML = opnameMatches.length ? opnameMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info"><div class="sr-title">${esc(p.nama)}</div><div class="sr-sub"><span>${esc(p.id)}</span>${stokPillHtml(p.stok, true)}</div></div>
      <button type="button" class="sr-btn secondary" onclick="pilihProdukOpnameByIdx(${idx})">Pilih</button>
    </div>
  `).join('') : '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
}

function pilihProdukOpnameByIdx(idx) {
  const p = opnameMatches[idx];
  if (!p) return;
  opnameSelectedId = p.id;
  document.getElementById('opnameFisik').value = p.stok;
  syncOpnameSelectedBox();
  document.getElementById('opnameFisik').focus();
}

function syncOpnameSelectedBox() {
  const box = document.getElementById('opnameSelectedBox');
  const info = document.getElementById('opnameSelectedInfo');
  if (!box || !info) return;
  const p = allProduk.find(x => x.id === opnameSelectedId);
  if (!p) return box.classList.add('hidden');
  box.classList.remove('hidden');
  info.innerHTML = `<strong style="font-size:14px;">${esc(p.nama)}</strong><div class="sr-sub"><span>ID: ${esc(p.id)}</span><span>Stok sistem: <strong>${p.stok}</strong></span></div>`;
  updateOpnamePreview();
}

function updateOpnamePreview() {
  const p = allProduk.find(x => x.id === opnameSelectedId);
  const prevEl = document.getElementById('opnamePreview');
  const btn = document.getElementById('btnSimpanOpname');
  const inp = document.getElementById('opnameFisik');
  if (!prevEl || !btn || !inp) return;
  const raw = inp.value;
  if (!p || raw === '') { prevEl.innerHTML = '<span class="preview-pill neutral">Masukkan jumlah stok fisik aktual</span>'; btn.disabled = true; return; }
  const fisik = parseInt(raw, 10);
  if (Number.isNaN(fisik) || fisik < 0) { prevEl.innerHTML = '<span class="preview-pill minus">Angka harus 0 atau lebih</span>'; btn.disabled = true; return; }
  const selisih = fisik - p.stok;
  if (selisih === 0) { prevEl.innerHTML = `<span class="preview-pill neutral">Stok sama (${p.stok}) — tidak ada perubahan</span>`; btn.disabled = true; return; }
  prevEl.innerHTML = `<span class="preview-pill${selisih < 0 ? ' minus' : ''}">${p.stok} → ${fisik} (Selisih: ${selisih > 0 ? '+' + selisih : selisih})</span>`;
  btn.disabled = false;
}

async function simpanOpnameForm() {
  const p = allProduk.find(x => x.id === opnameSelectedId);
  if (!p) return;
  const fisik = parseInt(document.getElementById('opnameFisik').value, 10);
  if (Number.isNaN(fisik) || fisik < 0 || fisik === p.stok) return;
  const btn = document.getElementById('btnSimpanOpname');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  try {
    const res = await apiPost('simpanOpname', {
      idProduk: p.id,
      stokFisik: fisik,
      tglInput: document.getElementById('opnameTanggal').value,
      alasan: document.getElementById('opnameAlasan').value,
      pin: pinKasir
    });
    btn.textContent = 'Simpan Penyesuaian Stok';
    if (!res.ok && String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      document.getElementById('opnameAlasan').value = '';
      opnameSelectedId = '';
      syncOpnameSelectedBox();
      muatProduk();
      muatRiwayatStokKelola();
    } else updateOpnamePreview();
  } catch (err) {
    btn.textContent = 'Simpan Penyesuaian Stok';
    updateOpnamePreview();
    showNotif((err && err.message) || 'Gagal menyimpan opname.', 'error');
  }
}

// ---- LAPORAN, REKAP WA & GRAFIK ----
function buildTeksRekapWA() {
  if (!lastLaporanData) return '';
  const r = lastLaporanData;
  const lines = [
    '*REKAP PENJUALAN HARIAN*',
    'KDKMP Taman Endah',
    'Tanggal: ' + formatTanggalID(r.tanggal),
    '',
    'Total Omzet: ' + rp(r.omzetHari),
    'Item Terjual: ' + r.itemHari,
    'Jenis Produk: ' + r.jumlahJenis
  ];
  if (r.transaksi && r.transaksi.length) {
    lines.push('', '*Rincian Penjualan:*');
    r.transaksi.forEach(t => lines.push(`• ${t.nama} — ${t.qty}x (${rp(t.total)})${t.catatan ? ' (' + t.catatan + ')' : ''}`));
  } else lines.push('', '_Belum ada penjualan pada tanggal ini._');
  if (r.chart) lines.push('', `*Ringkasan ${r.chart.rangeLabel}:*`, `Total: ${rp(r.chart.totalRentang)} | ${r.chart.avgLabel}: ${rp(r.chart.rataRataRentang)}`);
  if (r.stokAlert && r.stokAlert.length) {
    lines.push('', '*Perlu Restock:*');
    r.stokAlert.slice(0, 10).forEach(s => lines.push(`• ${s.nama} (${s.stok <= 0 ? 'Habis' : 'Sisa ' + s.stok})`));
  }
  return lines.join('\n');
}

function salinRekapWA() {
  if (!lastLaporanData) return showNotif('Tunggu data laporan selesai dimuat.', 'error');
  copyTextGeneric(buildTeksRekapWA(), 'Rekap berhasil disalin! Silakan tempel di grup WhatsApp.');
}

function kirimRekapWA() {
  if (!lastLaporanData) return showNotif('Tunggu data laporan selesai dimuat.', 'error');
  window.open('https://wa.me/?text=' + encodeURIComponent(buildTeksRekapWA()), '_blank', 'noopener,noreferrer');
}

async function hapusTrx(idx) {
  if (!lastLaporanData || !lastLaporanData.transaksi[idx]) return;
  const t = lastLaporanData.transaksi[idx];
  const yakin = await openConfirmModal('Hapus Transaksi', `Hapus "${t.qty}x ${t.nama}" (${rp(t.total)})? Stok produk akan dikembalikan otomatis.`, 'Ya, Hapus');
  if (!yakin) return;
  if (!pinKasir) {
    showNotif('Silakan buka Kelola Toko dan verifikasi PIN terlebih dahulu untuk menghapus entri.', 'error');
    return openPinModal('kasir');
  }
  const btn = document.getElementById('btnHapus-' + idx);
  if (btn) { btn.disabled = true; btn.textContent = 'Menghapus...'; }
  try {
    const res = await apiPost('hapusPenjualan', { rowIdx: t.rowIdx, waktu: t.waktu, tanggal: t.tanggal, idProduk: t.idProduk, qty: t.qty, pin: pinKasir });
    if (!res.ok) {
      if (btn) { btn.disabled = false; btn.textContent = 'Hapus'; }
      if (String(res.msg || '').includes('PIN')) { pinKasir = ''; syncAdminSessionUI(); }
      return showNotif(res.msg || 'Gagal menghapus entri.', 'error');
    }
    showNotif(res.msg || 'Entri berhasil dihapus.', 'success');
    muatProduk();
    muatLaporan();
  } catch (err) {
    if (btn) { btn.disabled = false; btn.textContent = 'Hapus'; }
    showNotif((err && err.message) || 'Gagal menghapus entri.', 'error');
  }
}

const barValueLabelPlugin = {
  id: 'barValueLabel',
  afterDatasetsDraw(chart) {
    const ds = chart.data.datasets[0];
    const meta = chart.getDatasetMeta(0);
    if (!ds || !meta || meta.hidden) return;
    const vals = ds.data.map(v => Number(v) || 0);
    const maxVal = Math.max(0, ...vals);
    if (maxVal <= 0) return;
    const isDense = vals.length > 12;
    const ctx = chart.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#334155';
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    meta.data.forEach((bar, i) => {
      if (vals[i] <= 0 || (isDense && vals[i] < maxVal)) return;
      ctx.fillText(formatShortRp(vals[i]), bar.x, Math.max(bar.y - 4, 12));
    });
    ctx.restore();
  }
};

async function muatLaporan() {
  const tglEl = document.getElementById('tglLaporan');
  const rentangEl = document.getElementById('rentangGrafik');
  const listEl = document.getElementById('lap-list');
  if (!tglEl || !rentangEl || !listEl) return;

  const tgl = tglEl.value || getLocalTodayStr();
  const rentang = rentangEl.value;
  listEl.textContent = 'Memuat data laporan...';
  try {
    const r = await apiPost('getLaporan', { targetDate: tgl, rentang, pin: pinLaporan });
    if (!r || !r.ok) {
      if (r && String(r.msg || '').includes('PIN')) { pinLaporan = ''; syncAdminSessionUI(); }
      showNotif((r && r.msg) || 'Akses ditolak.', 'error');
      return;
    }
    lastLaporanData = r;
    const tglID = formatTanggalID(r.tanggal);
    document.getElementById('lbl-omzet').textContent = 'Omzet (' + tglID + ')';
    document.getElementById('lbl-item').textContent = 'Item Terjual (' + tglID + ')';
    document.getElementById('lbl-jenis').textContent = 'Jenis Produk (' + tglID + ')';
    document.getElementById('lap-omzet').textContent = rp(r.omzetHari);
    document.getElementById('lap-item').textContent = r.itemHari;
    document.getElementById('lap-trx').textContent = r.jumlahJenis;
    document.getElementById('judulGrafikOmzet').textContent = r.chart.title;
    document.getElementById('range-total').textContent = rp(r.chart.totalRentang);
    document.getElementById('lbl-range-avg').textContent = r.chart.avgLabel;
    document.getElementById('range-avg').textContent = rp(r.chart.rataRataRentang);
    document.getElementById('subGrafikTop').textContent = r.chart.rangeLabel;
    document.getElementById('judulRincian').textContent = 'Rincian Penjualan — ' + tglID;
    renderGrafikOmzet(r.chart);
    renderTopProduk(r.topProduk, r.chart.rangeLabel);
    renderRincianTransaksi(r.transaksi, tglID);
    renderStokAlert(r.stokAlert);
    renderRiwayatListHTML('riwayatStokList', r.riwayatStok, 'Belum ada riwayat stok barang masuk atau penyesuaian.');
  } catch (err) {
    listEl.textContent = 'Gagal memuat laporan. Klik Refresh untuk mencoba lagi.';
    showNotif((err && err.message) || 'Gagal mengambil data laporan.', 'error');
  }
}

function renderGrafikOmzet(c) {
  const canvas = document.getElementById('chartOmzet');
  const emptyEl = document.getElementById('chartOmzetEmpty');
  if (!canvas || !emptyEl) return;
  if (typeof Chart === 'undefined') {
    canvas.classList.add('hidden');
    emptyEl.textContent = 'Library grafik sedang dimuat. Silakan klik Refresh.';
    emptyEl.classList.remove('hidden');
    return;
  }
  canvas.classList.remove('hidden');
  emptyEl.classList.add('hidden');
  const hasPos = c.values.some(v => Number(v) > 0);
  if (chartOmzetInst) chartOmzetInst.destroy();
  chartOmzetInst = new Chart(canvas, {
    type: 'bar',
    data: { labels: c.labels, datasets: [{ label: 'Omzet', data: c.values, backgroundColor: '#991b1b', hoverBackgroundColor: '#7f1d1d', borderRadius: 5, maxBarThickness: 44 }] },
    plugins: [barValueLabelPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 20, right: 6 } },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => 'Omzet: ' + rp(ctx.parsed.y) } } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#475569', maxRotation: 0, autoSkip: true, maxTicksLimit: c.labels.length > 12 ? 8 : 12 } },
        y: { beginAtZero: true, suggestedMax: hasPos ? undefined : 100000, grid: { color: '#f1f5f9' }, ticks: { color: '#475569', font: { size: 11 }, maxTicksLimit: 6, callback: v => formatShortRp(v) } }
      }
    }
  });
}

function renderTopProduk(topProduk, rangeLabel) {
  const box = document.getElementById('topChartBox');
  const canvas = document.getElementById('chartTop');
  const emptyEl = document.getElementById('chartTopEmpty');
  const listEl = document.getElementById('topProdukList');
  if (!box || !canvas || !emptyEl || !listEl) return;
  if (!topProduk || !topProduk.length) {
    if (chartTopInst) { chartTopInst.destroy(); chartTopInst = null; }
    box.classList.add('hidden');
    listEl.innerHTML = '';
    emptyEl.textContent = `Belum ada penjualan pada ${rangeLabel.toLowerCase()}.`;
    emptyEl.classList.remove('hidden');
    return;
  }
  if (typeof Chart === 'undefined') return;
  emptyEl.classList.add('hidden');
  box.classList.remove('hidden');
  const totalQty = topProduk.reduce((sum, x) => sum + (Number(x.qty) || 0), 0);
  if (chartTopInst) chartTopInst.destroy();
  chartTopInst = new Chart(canvas, {
    type: 'doughnut',
    data: { labels: topProduk.map(x => x.nama), datasets: [{ data: topProduk.map(x => x.qty), backgroundColor: CHART_COLORS, borderColor: '#fff', borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${topProduk[ctx.dataIndex].qty} terjual (${rp(topProduk[ctx.dataIndex].total)})` } } } }
  });
  listEl.innerHTML = topProduk.map((item, i) => `
    <div class="top-row">
      <div class="top-left"><span class="top-dot" style="background:${CHART_COLORS[i % CHART_COLORS.length]};"></span><span class="top-name">${esc(item.nama)}</span></div>
      <div class="top-right"><strong>${item.qty}x</strong><span class="top-pct">${totalQty > 0 ? Math.round((item.qty / totalQty) * 100) : 0}%</span></div>
    </div>
  `).join('');
}

function renderRincianTransaksi(transaksi, tglID) {
  const el = document.getElementById('lap-list');
  if (!el) return;
  if (!transaksi || !transaksi.length) { el.innerHTML = `<div class="muted-note">Belum ada penjualan tercatat pada ${esc(tglID)}.</div>`; return; }
  el.innerHTML = transaksi.map((t, idx) => `
    <div class="trx-item">
      <div style="flex:1;min-width:0;">
        <strong>${esc(t.qty)}x ${esc(t.nama)}</strong>
        <div class="trx-meta">${esc([t.waktu, t.catatan].filter(Boolean).join(' • '))}</div>
      </div>
      <div class="trx-right">
        <span class="trx-total">${rp(t.total)}</span>
        <button type="button" id="btnHapus-${idx}" class="btn-hapus-trx" onclick="hapusTrx(${idx})">Hapus</button>
      </div>
    </div>
  `).join('');
}

function renderStokAlert(items) {
  const chip = document.getElementById('stokAlertCount');
  const el = document.getElementById('stokAlertList');
  if (!chip || !el) return;
  if (!items || !items.length) {
    chip.textContent = 'Aman';
    chip.className = 'count-chip ok';
    el.innerHTML = '<div class="muted-note">Semua stok produk di atas 5.</div>';
    return;
  }
  chip.textContent = items.length + ' produk';
  chip.className = 'count-chip warn';
  el.innerHTML = items.map(s => `
    <div class="mini-row">
      <div><div class="mini-title">${esc(s.nama)}</div><div class="mini-meta">${esc(s.kategori)}</div></div>
      ${stokPillHtml(s.stok, false)}
    </div>
  `).join('');
}

// ---- EVENT GLOBAL & INISIALISASI ----
document.addEventListener('click', e => {
  if (!e.target.closest('.admin-menu-wrap')) closeAdminMenu();
  if (pinKasir || pinLaporan) resetIdleTimer();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeAdminMenu();
    closeMoreSheet();
    closeProductModal();
    closePinModal();
    resolveConfirmModal(false);
  }
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash.replace('#', '').trim();
  if (PAGE_MAP[h]) navigateTo(h, { skipHash: true });
});

hydrateIcons();
document.getElementById('footerYear').textContent = String(new Date().getFullYear());
syncAdminSessionUI();

const initialHash = window.location.hash.replace('#', '').trim();
const startPage = (initialHash && ['beranda', 'profil', 'produk', 'unit-usaha', 'pengelola', 'informasi'].includes(initialHash))
  ? initialHash
  : 'beranda';

navigateTo(startPage, { skipHash: true, keepScroll: true, skipFetch: true });
muatProduk();
