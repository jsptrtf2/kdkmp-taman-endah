const API_URL = 'https://script.google.com/macros/s/AKfycbxTeUYv87gQH9PyDxJyEjZD829avSGEkUdkMoaS62xN_PPExWYHf0edm_hfFGBT3w39xQ/exec';
const WA_ADMIN = '62895704144149';
const LOGO_URL = 'https://jsptrtf2.github.io/kdkmp-taman-endah/foto/logo_kdkmp.png';
const PER_PAGE = 24;

const PRODUK_CACHE_KEY = 'kdkmp_produk_cache_v1';
const PRODUK_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // batas simpan lokal 7 hari

const CHART_COLORS = ['#991b1b', '#15803d', '#1d4ed8', '#d97706', '#64748b'];

const PLACEHOLDER_SVG =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="3" width="18" height="18" rx="3"/>' +
    '<circle cx="8.5" cy="8.5" r="1.5"/>' +
    '<path d="M21 15l-5-5L5 21"/>' +
  '</svg>';

const EMPTY_SVG =
  '<svg class="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="8"/>' +
    '<path d="m21 21-4.3-4.3"/>' +
  '</svg>';

let allProduk = [];
let hasLoadedProduk = false;
let lastProdukSignature = '';
let lastProdukSavedAt = 0;
let produkFetchSeq = 0;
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
let isCheckingPin = false;
let chartOmzetInst = null;
let chartTopInst = null;
let currentPage = 1;
let lastLaporanData = null;

// ---- API FETCH KE GOOGLE APPS SCRIPT (TANPA COOKIE AKUN GOOGLE) ----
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
  if (!isApiConfigured()) {
    throw new Error('API_URL di app.js belum diisi dengan URL Web App /exec.');
  }
  const url = API_URL.trim() + '?action=getProduk&_t=' + Date.now();
  const resp = await fetch(url, {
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
  if (!isApiConfigured()) {
    throw new Error('API_URL di app.js belum diisi dengan URL Web App /exec.');
  }
  // Gunakan text/plain agar lolos CORS tanpa OPTIONS preflight di Apps Script
  const resp = await fetch(API_URL.trim(), {
    method: 'POST',
    credentials: 'omit',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action: action }, payload || {}))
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
    if (
      !parsed ||
      parsed.apiUrl !== API_URL.trim() ||
      !Array.isArray(parsed.data) ||
      parsed.data.length === 0 ||
      typeof parsed.savedAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() - parsed.savedAt > PRODUK_CACHE_MAX_AGE_MS) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function writeProdukCache(data, savedAt) {
  try {
    localStorage.setItem(PRODUK_CACHE_KEY, JSON.stringify({
      v: 1,
      apiUrl: API_URL.trim(),
      savedAt: savedAt,
      data: data
    }));
  } catch (e) {
    // Abaikan jika localStorage dibatasi (misal WebView/kuota penuh)
  }
}

function formatSyncTime(ts) {
  if (!ts) return '';
  const dt = new Date(ts);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  if (dt.toDateString() === new Date().toDateString()) return hh + '.' + mm;
  const dd = String(dt.getDate()).padStart(2, '0');
  const mo = String(dt.getMonth() + 1).padStart(2, '0');
  return dd + '/' + mo + ' ' + hh + '.' + mm;
}

function setSyncStatus(state, timeLabel) {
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

// ---- UTILITAS ----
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
  const parts = iso.split('-');
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function isSubsidiCat(kat) {
  return String(kat || '').trim().toLowerCase() === 'subsidi';
}

function isNonSubsidiCat(kat) {
  return String(kat || '').trim().toLowerCase() === 'non subsidi';
}

function getKatalogRank(p) {
  if (isSubsidiCat(p.kategori)) return 0; // Subsidi selalu di atas meski habis
  return (Number(p.stok) || 0) <= 0 ? 2 : 1; // Non-subsidi habis turun ke urutan akhir
}

function getStokMeta(rawStok) {
  const n = Number(rawStok);
  const stok = Number.isFinite(n) ? n : 0;
  if (stok <= 0) return { stok: stok, cls: 'out', label: 'Habis (0)' };
  if (stok <= 5) return { stok: stok, cls: 'low', label: 'Menipis: ' + stok };
  return { stok: stok, cls: 'safe', label: 'Stok: ' + stok };
}

function stokPillHtml(rawStok, compact) {
  const m = getStokMeta(rawStok);
  return `<span class="stok-pill ${m.cls}${compact ? ' compact' : ''}"><span class="stok-dot" aria-hidden="true"></span>${esc(m.label)}</span>`;
}

function geserTanggalInput(inputId, deltaHari, triggerLaporan) {
  const el = document.getElementById(inputId);
  el.value = shiftDateStr(el.value, deltaHari);
  if (triggerLaporan) muatLaporan();
}

function keHariIniInput(inputId, triggerLaporan) {
  document.getElementById(inputId).value = getLocalTodayStr();
  if (triggerLaporan) muatLaporan();
}

function initLogo() {
  const box = document.getElementById('logoBox');
  if (LOGO_URL) {
    box.innerHTML = `<img src="${esc(LOGO_URL)}" alt="Logo KDKMP" onerror="handleLogoError(this)">`;
  } else {
    box.innerHTML = '<span class="brand-logo-fallback">KDKMP</span>';
  }
}

function handleLogoError(img) {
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

function bukaWA() {
  const pesan = encodeURIComponent('Halo Admin Gerai KDKMP Desa Taman Endah, saya ingin bertanya mengenai produk/stok yang tersedia.');
  window.open('https://wa.me/' + WA_ADMIN + '?text=' + pesan, '_blank', 'noopener,noreferrer');
}

function updateStatusToko() {
  const jam = new Date().getHours();
  const el = document.getElementById('toko-status');
  if (jam >= 8 && jam < 16) {
    el.innerHTML = '<span class="status-dot" aria-hidden="true"></span>BUKA SEKARANG';
    el.className = 'status-badge';
  } else {
    el.innerHTML = '<span class="status-dot" aria-hidden="true"></span>TUTUP (Buka 08.00)';
    el.className = 'status-badge tutup';
  }
}

function showNotif(msg, type) {
  const el = document.getElementById('notif');
  el.innerHTML = `<span>${esc(msg)}</span><button type="button" class="alert-close" aria-label="Tutup notifikasi" onclick="hideNotif()">&times;</button>`;
  el.className = 'alert ' + type;
}

function hideNotif() {
  const el = document.getElementById('notif');
  el.className = 'alert';
  el.innerHTML = '';
}

function setActiveTabButton(id, active) {
  const btn = document.getElementById(id);
  btn.classList.toggle('active', active);
  btn.setAttribute('aria-selected', active ? 'true' : 'false');
}

function bukaTab(jenis) {
  document.getElementById('tab-katalog').classList.toggle('hidden', jenis !== 'katalog');
  document.getElementById('tab-kelola').classList.toggle('hidden', jenis !== 'kasir');
  document.getElementById('tab-laporan').classList.toggle('hidden', jenis !== 'laporan');

  setActiveTabButton('btn-katalog', jenis === 'katalog');
  setActiveTabButton('btn-kasir', jenis === 'kasir');
  setActiveTabButton('btn-laporan', jenis === 'laporan');
  hideNotif();

  if (jenis === 'katalog') muatProduk();
  if (jenis === 'kasir') {
    muatProduk();
    muatRiwayatStokKelola();
  }
  if (jenis === 'laporan') muatLaporan();
}

function pilihSubKelola(sub) {
  const tabs = ['penjualan', 'restock', 'produk', 'opname'];
  tabs.forEach(t => {
    document.getElementById('sub-' + t).classList.toggle('hidden', sub !== t);
    const btn = document.getElementById('subbtn-' + t);
    btn.classList.toggle('active', sub === t);
    btn.setAttribute('aria-selected', sub === t ? 'true' : 'false');
  });
  hideNotif();

  if (sub === 'restock' || sub === 'opname') {
    muatRiwayatStokKelola();
  }
}

async function pilihMenu(jenis) {
  if (jenis === 'katalog') return bukaTab('katalog');
  if (jenis === 'kasir' && pinKasir) return bukaTab('kasir');
  if (jenis === 'laporan' && pinLaporan) return bukaTab('laporan');
  if (isCheckingPin) return;

  const label = jenis === 'kasir' ? 'Kelola (Pengelola)' : 'Laporan & Grafik';
  const input = prompt('Masukkan PIN ' + label + ':');
  if (!input) return;

  const pin = input.trim();
  isCheckingPin = true;
  try {
    const res = await apiPost('cekPin', { pin: pin, jenis: jenis });
    if (!res || !res.ok || !res.valid) {
      showNotif((res && res.msg) || ('Akses ditolak: PIN ' + label + ' salah!'), 'error');
      return;
    }
    if (jenis === 'kasir') pinKasir = pin;
    if (jenis === 'laporan') pinLaporan = pin;
    bukaTab(jenis);
  } catch (err) {
    showNotif((err && err.message) || 'Gagal memverifikasi PIN. Periksa koneksi lalu coba lagi.', 'error');
  } finally {
    isCheckingPin = false;
  }
}

// ---- KATALOG PRODUK ----
function renderSkeleton() {
  const grid = document.getElementById('katalog-grid');
  const infoEl = document.getElementById('katalogInfo');
  const pagEl = document.getElementById('pagination');

  infoEl.textContent = 'Memuat daftar produk...';
  pagEl.classList.add('hidden');
  grid.setAttribute('aria-busy', 'true');

  let html = '';
  for (let i = 0; i < 8; i++) {
    html += `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skel-block skel-img"></div>
        <div class="skel-body">
          <div class="skel-block skel-line"></div>
          <div class="skel-block skel-line w-85"></div>
          <div class="skel-block skel-line w-55"></div>
          <div class="skel-block skel-line w-40"></div>
        </div>
      </div>
    `;
  }
  grid.innerHTML = html;
}

function renderErrorState(detail) {
  const grid = document.getElementById('katalog-grid');
  const infoEl = document.getElementById('katalogInfo');
  const pagEl = document.getElementById('pagination');

  infoEl.textContent = 'Gagal memuat produk';
  pagEl.classList.add('hidden');
  grid.setAttribute('aria-busy', 'false');
  grid.innerHTML = `
    <div class="state-box">
      <p class="state-title">Data produk belum dapat dimuat</p>
      <p class="state-desc">${esc(detail || 'Terjadi gangguan koneksi saat mengambil data dari spreadsheet.')}</p>
      <button type="button" class="state-btn" onclick="muatProduk()">Coba Lagi</button>
    </div>
  `;
}

function applyProdukData(data) {
  allProduk = Array.isArray(data) ? data : [];
  lastProdukSignature = JSON.stringify(allProduk);

  // Sinkronisasi dropdown kategori Katalog & Input Penjualan
  const katSet = [...new Set(allProduk.map(p => String(p.kategori || 'Lainnya').trim()))];
  const katOptions = '<option value="">Semua Kategori</option>' +
    katSet.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');

  const filterKatEl = document.getElementById('filterKat');
  const prevKat = filterKatEl.value;
  filterKatEl.innerHTML = katOptions;
  if (prevKat && katSet.includes(prevKat)) filterKatEl.value = prevKat;

  const kasirKatEl = document.getElementById('kasirKatFilter');
  const prevKasirKat = kasirKatEl.value;
  kasirKatEl.innerHTML = katOptions;
  if (prevKasirKat && katSet.includes(prevKasirKat)) kasirKatEl.value = prevKasirKat;

  // Sinkronisasi datalist kategori di Kelola Produk
  const defaultKats = ['Subsidi', 'Non Subsidi'];
  const mergedKats = [...new Set([...defaultKats, ...katSet])];
  document.getElementById('katDatalist').innerHTML =
    mergedKats.map(k => `<option value="${esc(k)}"></option>`).join('');

  updateFilterControls();
  renderKatalog(false);
  renderCariKasir();
  renderCariRestock();
  renderKelolaProdukList();
  renderCariOpname();
  syncOpnameSelectedBox();
}

async function muatProduk() {
  // 1. Tampilkan katalog terakhir dari localStorage seketika
  if (!hasLoadedProduk) {
    const cached = readProdukCache();
    if (cached) {
      hasLoadedProduk = true;
      lastProdukSavedAt = cached.savedAt;
      applyProdukData(cached.data);
      setSyncStatus('syncing', formatSyncTime(cached.savedAt));
    } else {
      renderSkeleton();
      setSyncStatus('clear');
    }
  } else {
    setSyncStatus('syncing', formatSyncTime(lastProdukSavedAt));
  }

  // 2. Perbarui diam-diam di belakang layar dari Apps Script API
  const reqId = ++produkFetchSeq;
  try {
    const data = await apiGetProduk();
    if (reqId !== produkFetchSeq) return;

    const now = Date.now();
    const freshSig = JSON.stringify(data);
    const changed = !hasLoadedProduk || freshSig !== lastProdukSignature;

    hasLoadedProduk = true;
    lastProdukSavedAt = now;
    writeProdukCache(data, now);

    // Render ulang hanya bila ada perubahan agar layar tidak berkedip
    if (changed) {
      applyProdukData(data);
    }
    setSyncStatus('fresh', formatSyncTime(now));
  } catch (err) {
    if (reqId !== produkFetchSeq) return;
    const msg = (err && err.message) ? err.message : '';
    if (!hasLoadedProduk) {
      setSyncStatus('clear');
      renderErrorState(msg);
    } else {
      setSyncStatus('offline', formatSyncTime(lastProdukSavedAt));
    }
  }
}

async function muatRiwayatStokKelola() {
  if (!pinKasir) return;
  try {
    const res = await apiPost('getRiwayatStokKelola', { pin: pinKasir });
    if (!res || !res.ok) {
      if (res && String(res.msg || '').includes('PIN')) pinKasir = '';
      return;
    }
    riwayatKelola = Array.isArray(res.items) ? res.items : [];
    renderRiwayatListHTML('kelolaRiwayatStokList', riwayatKelola.slice(0, 10), 'Belum ada riwayat stok barang masuk atau penyesuaian.');
    const opnameItems = riwayatKelola.filter(x => String(x.keterangan || '').startsWith('[OPNAME]'));
    renderRiwayatListHTML('opnameRiwayatList', opnameItems.slice(0, 10), 'Belum ada riwayat stok opname tercatat.');
  } catch (err) {
    document.getElementById('kelolaRiwayatStokList').innerHTML = '<div class="muted-note">Gagal memuat riwayat terbaru.</div>';
  }
}

function renderRiwayatListHTML(elId, items, emptyMsg) {
  const el = document.getElementById(elId);
  if (!items || !items.length) {
    el.innerHTML = `<div class="muted-note">${esc(emptyMsg)}</div>`;
    return;
  }
  el.innerHTML = items.map(s => {
    const meta = [formatTanggalID(s.tanggal) + ' ' + s.waktu, s.stokSebelum + ' → ' + s.stokSesudah];
    if (s.keterangan) meta.push(s.keterangan);
    const isNeg = Number(s.qty) < 0;
    const qtyTxt = Number(s.qty) > 0 ? '+' + s.qty : String(s.qty);
    return `
      <div class="mini-row">
        <div style="min-width:0; flex:1;">
          <div class="mini-title">${esc(s.nama)}</div>
          <div class="mini-meta">${esc(meta.join(' • '))}</div>
        </div>
        <span class="${isNeg ? 'qty-out' : 'qty-in'}">${esc(qtyTxt)}</span>
      </div>
    `;
  }).join('');
}

function updateFilterControls() {
  const q = document.getElementById('cariProduk').value.trim();
  const kat = document.getElementById('filterKat').value;
  const sort = document.getElementById('sortProduk').value;
  const hasActive = Boolean(q || kat || sort);

  document.getElementById('clearSearchBtn').classList.toggle('hidden', !q);
  document.getElementById('btnResetFilter').disabled = !hasActive;
}

function onFilterChange() {
  updateFilterControls();
  renderKatalog(true);
}

function clearSearch() {
  const input = document.getElementById('cariProduk');
  input.value = '';
  input.focus();
  onFilterChange();
}

function resetFilter() {
  document.getElementById('cariProduk').value = '';
  document.getElementById('filterKat').value = '';
  document.getElementById('sortProduk').value = '';
  updateFilterControls();
  renderKatalog(true);
}

function renderKatalog(resetPage) {
  if (resetPage) currentPage = 1;

  const q = document.getElementById('cariProduk').value.trim().toLowerCase();
  const kat = document.getElementById('filterKat').value;
  const sort = document.getElementById('sortProduk').value;
  const hasActiveFilter = Boolean(q || kat || sort);

  let filtered = allProduk.filter(p => {
    const nama = String(p.nama || '').toLowerCase();
    const k = String(p.kategori || 'Lainnya').trim();
    return (!kat || k === kat) && nama.includes(q);
  });

  filtered.sort((a, b) => {
    const rankDiff = getKatalogRank(a) - getKatalogRank(b);
    if (rankDiff !== 0) return rankDiff;

    if (sort === 'murah') return (Number(a.harga) || 0) - (Number(b.harga) || 0);
    if (sort === 'mahal') return (Number(b.harga) || 0) - (Number(a.harga) || 0);
    if (sort === 'stok') return (Number(b.stok) || 0) - (Number(a.stok) || 0);
    return 0;
  });

  const grid = document.getElementById('katalog-grid');
  const pagEl = document.getElementById('pagination');
  const infoEl = document.getElementById('katalogInfo');
  grid.setAttribute('aria-busy', 'false');

  if (!filtered.length) {
    infoEl.textContent = '0 produk ditemukan';
    pagEl.classList.add('hidden');
    grid.innerHTML = `
      <div class="state-box">
        ${EMPTY_SVG}
        <p class="state-title">Produk tidak ditemukan</p>
        <p class="state-desc">${hasActiveFilter ? 'Coba gunakan kata kunci lain atau reset filter yang sedang aktif.' : 'Belum ada data produk yang tersedia saat ini.'}</p>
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

  grid.innerHTML = tampil.map(p => {
    const subsidi = isSubsidiCat(p.kategori);
    const isHabis = (Number(p.stok) || 0) <= 0;
    const showBadge = subsidi || !isNonSubsidiCat(p.kategori);
    const badgeCls = subsidi ? 'prod-badge subsidi' : 'prod-badge';
    const badgeHtml = showBadge ? `<span class="${badgeCls}">${esc(p.kategori)}</span>` : '';
    const hasFoto = Boolean(String(p.foto || '').trim());
    const imgContent = hasFoto
      ? `<img class="prod-img" src="${esc(p.foto)}" alt="${esc(p.nama)}" loading="lazy" onerror="handleImgError(this)">`
      : `<div class="prod-placeholder">${PLACEHOLDER_SVG}<span>Belum ada foto</span></div>`;

    return `
      <article class="prod-card${isHabis ? ' is-out' : ''}">
        <div class="prod-img-wrap${hasFoto ? '' : ' no-img'}${showBadge ? ' has-badge' : ''}">
          ${imgContent}
          ${badgeHtml}
        </div>
        <div class="prod-body">
          <h2 class="prod-name" title="${esc(p.nama)}">${esc(p.nama)}</h2>
          <div class="prod-price">${rp(p.harga)}</div>
          <div class="prod-stock-row">${stokPillHtml(p.stok, false)}</div>
        </div>
      </article>
    `;
  }).join('');

  renderPagination(totalPages);
}

function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items = [1];
  if (current > 3) items.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) items.push(i);
  if (current < total - 2) items.push('...');
  items.push(total);
  return items;
}

function renderPagination(totalPages) {
  const pagEl = document.getElementById('pagination');
  if (totalPages <= 1) {
    pagEl.classList.add('hidden');
    pagEl.innerHTML = '';
    return;
  }

  const items = getPageItems(currentPage, totalPages);
  let html = `<button type="button" class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="gantiHalaman(${currentPage - 1})" aria-label="Halaman sebelumnya">&lsaquo; Prev</button>`;
  items.forEach(item => {
    if (item === '...') {
      html += '<span class="page-ellipsis" aria-hidden="true">&hellip;</span>';
    } else {
      const isActive = item === currentPage;
      html += `<button type="button" class="page-btn ${isActive ? 'active' : ''}" ${isActive ? 'aria-current="page"' : ''} onclick="gantiHalaman(${item})" aria-label="Halaman ${item}">${item}</button>`;
    }
  });
  html += `<button type="button" class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="gantiHalaman(${currentPage + 1})" aria-label="Halaman berikutnya">Next &rsaquo;</button>`;

  pagEl.innerHTML = html;
  pagEl.classList.remove('hidden');
}

function gantiHalaman(page) {
  currentPage = page;
  renderKatalog(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---- KELOLA 1: INPUT PENJUALAN ----
function renderCariKasir() {
  const q = (document.getElementById('kasirCari').value || '').toLowerCase().trim();
  const kat = document.getElementById('kasirKatFilter').value;

  const allMatched = allProduk
    .filter(p => {
      const k = String(p.kategori || 'Lainnya').trim();
      const txt = String(p.nama || '').toLowerCase() + ' ' + String(p.id || '').toLowerCase() + ' ' + k.toLowerCase();
      return (!kat || k === kat) && txt.includes(q);
    })
    .sort((a, b) => {
      const aSub = isSubsidiCat(a.kategori) ? 0 : 1;
      const bSub = isSubsidiCat(b.kategori) ? 0 : 1;
      if (aSub !== bSub) return aSub - bSub;
      return String(a.nama || '').localeCompare(String(b.nama || ''));
    });

  kasirMatches = allMatched.slice(0, 40);
  document.getElementById('kasirCountMeta').textContent =
    allMatched.length
      ? `Menampilkan ${kasirMatches.length} dari ${allMatched.length} produk`
      : '0 produk cocok';

  const box = document.getElementById('kasirHasilCari');
  if (!kasirMatches.length) {
    box.innerHTML = '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
    return;
  }

  box.innerHTML = kasirMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info">
        <div class="sr-title">${esc(p.nama)}</div>
        <div class="sr-sub">
          <span>${rp(p.harga)}</span>
          ${stokPillHtml(p.stok, true)}
        </div>
      </div>
      <button type="button" class="sr-btn" ${p.stok <= 0 ? 'disabled' : ''} onclick="tambahKeKeranjangByIdx(${idx})">
        ${p.stok <= 0 ? 'Habis' : '+ Tambah'}
      </button>
    </div>
  `).join('');
}

function tambahKeKeranjangByIdx(idx) {
  const p = kasirMatches[idx];
  if (!p || p.stok <= 0) return;

  const exist = cart.find(x => x.id === p.id);
  if (exist) {
    if (exist.qty < p.stok) {
      exist.qty += 1;
    } else {
      showNotif('Jumlah maksimal tercapai sesuai stok ' + p.nama + ' (' + p.stok + ').', 'error');
      return;
    }
  } else {
    cart.push({ id: p.id, nama: p.nama, harga: Number(p.harga) || 0, stok: Number(p.stok) || 0, qty: 1 });
  }
  renderKeranjang();
}

function updateCartTotalsUI() {
  let grand = 0;
  let totalItem = 0;
  cart.forEach(it => {
    const q = Number(it.qty) || 0;
    grand += it.harga * q;
    totalItem += q;
  });

  document.getElementById('cartTotal').textContent = rp(grand);
  const btnSave = document.getElementById('btnSimpanJual');
  const btnClear = document.getElementById('btnKosongkanCart');
  btnClear.disabled = cart.length === 0;
  btnSave.disabled = cart.length === 0 || totalItem <= 0;
  btnSave.textContent = cart.length ? `Simpan Penjualan (${totalItem} item)` : 'Simpan Penjualan';
}

function ubahQty(idx, delta) {
  const item = cart[idx];
  if (!item) return;
  const newQty = (Number(item.qty) || 0) + delta;
  if (newQty <= 0) {
    cart.splice(idx, 1);
    renderKeranjang();
    return;
  }
  if (newQty > item.stok) {
    showNotif('Stok ' + item.nama + ' hanya tersedia ' + item.stok + '.', 'error');
    return;
  }
  item.qty = newQty;
  const inp = document.getElementById('cartQty-' + idx);
  const sub = document.getElementById('cartSub-' + idx);
  if (inp) inp.value = newQty;
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${newQty} = <strong>${rp(item.harga * newQty)}</strong>`;
  updateCartTotalsUI();
}

function ubahQtyKetik(idx, rawVal) {
  const item = cart[idx];
  if (!item) return;
  if (rawVal === '') {
    item.qty = 0;
  } else {
    const num = parseInt(rawVal, 10);
    item.qty = Number.isNaN(num) || num < 0 ? 0 : num;
  }
  const sub = document.getElementById('cartSub-' + idx);
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${item.qty} = <strong>${rp(item.harga * item.qty)}</strong>`;
  updateCartTotalsUI();
}

function validasiQtyKetik(idx, inputEl) {
  const item = cart[idx];
  if (!item) return;
  let num = parseInt(inputEl.value, 10);
  if (Number.isNaN(num) || num < 1) {
    num = 1;
  } else if (num > item.stok) {
    num = item.stok;
    showNotif('Stok ' + item.nama + ' hanya tersedia ' + item.stok + '.', 'error');
  }
  item.qty = num;
  inputEl.value = num;
  const sub = document.getElementById('cartSub-' + idx);
  if (sub) sub.innerHTML = `${rp(item.harga)} &times; ${num} = <strong>${rp(item.harga * num)}</strong>`;
  updateCartTotalsUI();
}

function hapusItemCart(idx) {
  cart.splice(idx, 1);
  renderKeranjang();
}

function kosongkanCart() {
  if (!cart.length) return;
  cart = [];
  renderKeranjang();
}

function renderKeranjang() {
  const listEl = document.getElementById('cartList');
  if (!cart.length) {
    listEl.innerHTML = 'Belum ada produk dipilih.';
    updateCartTotalsUI();
    return;
  }

  listEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div style="flex:1; min-width:0;">
        <strong>${esc(item.nama)}</strong>
        <div id="cartSub-${idx}" style="font-size:11.5px; color:#64748b; font-variant-numeric:tabular-nums;">
          ${rp(item.harga)} &times; ${item.qty} = <strong>${rp(item.harga * item.qty)}</strong>
        </div>
      </div>
      <div class="qty-ctrl">
        <button type="button" class="qty-btn" aria-label="Kurangi jumlah" onclick="ubahQty(${idx}, -1)">-</button>
        <input type="number" id="cartQty-${idx}" class="qty-input" min="1" max="${item.stok}" value="${item.qty}" aria-label="Jumlah terjual ${esc(item.nama)}" oninput="ubahQtyKetik(${idx}, this.value)" onchange="validasiQtyKetik(${idx}, this)">
        <button type="button" class="qty-btn" aria-label="Tambah jumlah" onclick="ubahQty(${idx}, 1)">+</button>
        <button type="button" class="del-btn" aria-label="Hapus produk" onclick="hapusItemCart(${idx})">&times;</button>
      </div>
    </div>
  `).join('');

  updateCartTotalsUI();
}

async function simpanJual() {
  if (!cart.length) return showNotif('Keranjang masih kosong. Tambahkan produk dulu.', 'error');
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].qty < 1 || cart[i].qty > cart[i].stok) {
      return showNotif('Periksa jumlah ' + cart[i].nama + ' (maksimal ' + cart[i].stok + ').', 'error');
    }
  }

  const btn = document.getElementById('btnSimpanJual');
  const catatan = document.getElementById('kasirCatatan').value;
  const tglInput = document.getElementById('kasirTanggal').value;
  const payload = cart.map(x => ({ id: x.id, qty: x.qty }));

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await apiPost('catatPenjualanMulti', {
      items: payload,
      metode: 'Tunai',
      catatan: catatan,
      tglInput: tglInput,
      pin: pinKasir
    });
    if (!res.ok && String(res.msg || '').includes('PIN')) pinKasir = '';
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      cart = [];
      document.getElementById('kasirCatatan').value = '';
      document.getElementById('kasirCari').value = '';
      renderKeranjang();
      muatProduk();
    } else {
      updateCartTotalsUI();
    }
  } catch (err) {
    updateCartTotalsUI();
    showNotif((err && err.message) || 'Gagal menyimpan penjualan. Periksa koneksi lalu coba lagi.', 'error');
  }
}

// ---- KELOLA 2: STOK BARANG MASUK (MULTI-PRODUK) ----
function renderCariRestock() {
  const q = (document.getElementById('restockCari').value || '').toLowerCase().trim();
  const allMatched = allProduk
    .filter(p => {
      const txt = String(p.nama || '').toLowerCase() + ' ' + String(p.id || '').toLowerCase() + ' ' + String(p.kategori || '').toLowerCase();
      return txt.includes(q);
    })
    .sort((a, b) => {
      const aPri = a.stok <= 0 ? 0 : (a.stok <= 5 ? 1 : 2);
      const bPri = b.stok <= 0 ? 0 : (b.stok <= 5 ? 1 : 2);
      if (aPri !== bPri) return aPri - bPri;
      const aSub = isSubsidiCat(a.kategori) ? 0 : 1;
      const bSub = isSubsidiCat(b.kategori) ? 0 : 1;
      if (aSub !== bSub) return aSub - bSub;
      return String(a.nama || '').localeCompare(String(b.nama || ''));
    });

  restockMatches = allMatched.slice(0, 40);
  document.getElementById('restockCountMeta').textContent =
    allMatched.length
      ? `Menampilkan ${restockMatches.length} dari ${allMatched.length} produk (stok tipis/habis di atas)`
      : '0 produk cocok';

  const box = document.getElementById('restockHasilCari');
  if (!restockMatches.length) {
    box.innerHTML = '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
    return;
  }

  box.innerHTML = restockMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info">
        <div class="sr-title">${esc(p.nama)}</div>
        <div class="sr-sub">
          <span>${esc(p.id)}</span>
          ${stokPillHtml(p.stok, true)}
        </div>
      </div>
      <button type="button" class="sr-btn" onclick="tambahRestockByIdx(${idx})">+ Pilih</button>
    </div>
  `).join('');
}

function tambahRestockByIdx(idx) {
  const p = restockMatches[idx];
  if (!p) return;

  const exist = restockCart.find(x => x.id === p.id);
  if (exist) {
    exist.qty = (Number(exist.qty) || 0) + 1;
  } else {
    restockCart.push({ id: p.id, nama: p.nama, stok: Number(p.stok) || 0, qty: 10 });
  }
  renderRestockCart();
}

function updateRestockTotalsUI() {
  let totalUnit = 0;
  restockCart.forEach(it => { totalUnit += (Number(it.qty) || 0); });

  document.getElementById('restockCartSummary').textContent = totalUnit + ' unit';
  const btnSave = document.getElementById('btnSimpanRestock');
  const btnClear = document.getElementById('btnKosongkanRestock');
  btnClear.disabled = restockCart.length === 0;
  btnSave.disabled = restockCart.length === 0 || totalUnit <= 0;
  btnSave.textContent = restockCart.length
    ? `Simpan Stok Masuk (${restockCart.length} produk • +${totalUnit})`
    : 'Simpan Stok Masuk';
}

function ubahRestockQtyKetik(idx, rawVal) {
  const item = restockCart[idx];
  if (!item) return;
  if (rawVal === '') {
    item.qty = 0;
  } else {
    const n = parseInt(rawVal, 10);
    item.qty = Number.isNaN(n) || n < 0 ? 0 : n;
  }
  const afterEl = document.getElementById('restockAfter-' + idx);
  if (afterEl) afterEl.textContent = `${item.stok} → ${item.stok + item.qty} (+${item.qty})`;
  updateRestockTotalsUI();
}

function validasiRestockQtyKetik(idx, inputEl) {
  const item = restockCart[idx];
  if (!item) return;
  let n = parseInt(inputEl.value, 10);
  if (Number.isNaN(n) || n < 1) n = 1;
  item.qty = n;
  inputEl.value = n;
  const afterEl = document.getElementById('restockAfter-' + idx);
  if (afterEl) afterEl.textContent = `${item.stok} → ${item.stok + n} (+${n})`;
  updateRestockTotalsUI();
}

function hapusRestockItem(idx) {
  restockCart.splice(idx, 1);
  renderRestockCart();
}

function kosongkanRestockCart() {
  if (!restockCart.length) return;
  restockCart = [];
  renderRestockCart();
}

function renderRestockCart() {
  const listEl = document.getElementById('restockCartList');
  if (!restockCart.length) {
    listEl.innerHTML = 'Belum ada produk dipilih.';
    updateRestockTotalsUI();
    return;
  }

  listEl.innerHTML = restockCart.map((item, idx) => `
    <div class="cart-item">
      <div style="flex:1; min-width:0;">
        <strong>${esc(item.nama)}</strong>
        <div><span id="restockAfter-${idx}" class="preview-pill">${item.stok} → ${item.stok + item.qty} (+${item.qty})</span></div>
      </div>
      <div class="qty-ctrl">
        <input type="number" class="qty-input" min="1" value="${item.qty}" aria-label="Jumlah masuk ${esc(item.nama)}" oninput="ubahRestockQtyKetik(${idx}, this.value)" onchange="validasiRestockQtyKetik(${idx}, this)">
        <button type="button" class="del-btn" aria-label="Hapus dari daftar restock" onclick="hapusRestockItem(${idx})">&times;</button>
      </div>
    </div>
  `).join('');

  updateRestockTotalsUI();
}

async function simpanRestockMulti() {
  if (!restockCart.length) return showNotif('Pilih minimal 1 produk untuk stok masuk.', 'error');
  for (let i = 0; i < restockCart.length; i++) {
    if ((Number(restockCart[i].qty) || 0) < 1) {
      return showNotif('Jumlah masuk ' + restockCart[i].nama + ' harus minimal 1.', 'error');
    }
  }

  const btn = document.getElementById('btnSimpanRestock');
  const tgl = document.getElementById('restockTanggal').value;
  const ket = document.getElementById('restockKet').value;
  const payload = restockCart.map(x => ({ id: x.id, qty: x.qty }));

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await apiPost('tambahStokMulti', {
      items: payload,
      tglInput: tgl,
      keterangan: ket,
      pin: pinKasir
    });
    if (!res.ok && String(res.msg || '').includes('PIN')) pinKasir = '';
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      restockCart = [];
      document.getElementById('restockKet').value = '';
      document.getElementById('restockCari').value = '';
      renderRestockCart();
      muatProduk();
      muatRiwayatStokKelola();
    } else {
      updateRestockTotalsUI();
    }
  } catch (err) {
    updateRestockTotalsUI();
    showNotif((err && err.message) || 'Gagal menyimpan stok masuk. Periksa koneksi lalu coba lagi.', 'error');
  }
}

// ---- KELOLA 3: KELOLA PRODUK (TAMBAH / EDIT / HAPUS) ----
function updateFotoPreview() {
  const url = document.getElementById('prodFoto').value.trim();
  const box = document.getElementById('prodFotoPreview');
  if (!url) {
    box.innerHTML = PLACEHOLDER_SVG;
    return;
  }
  box.innerHTML = `<img src="${esc(url)}" alt="Pratinjau foto" onerror="handleMiniImgError(this)">`;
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
  const foto = document.getElementById('prodFoto').value.trim();
  const stokRaw = document.getElementById('prodStokAwal').value;

  if (!nama) return showNotif('Nama produk wajib diisi.', 'error');
  if (hargaRaw === '' || !Number.isFinite(harga) || harga < 0) return showNotif('Masukkan harga jual yang valid (0 atau lebih).', 'error');

  const isEdit = Boolean(prodEditId);
  const payload = {
    isEdit: isEdit,
    id: isEdit ? prodEditId : document.getElementById('prodId').value.trim(),
    nama: nama,
    kategori: kategori,
    harga: harga,
    stok: isEdit ? 0 : (stokRaw === '' ? 0 : parseInt(stokRaw, 10)),
    foto: foto
  };

  const btn = document.getElementById('btnSimpanProd');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await apiPost('simpanProduk', { data: payload, pin: pinKasir });
    btn.disabled = false;
    if (!res.ok) {
      btn.textContent = isEdit ? 'Simpan Perubahan' : 'Tambah Produk';
      if (String(res.msg || '').includes('PIN')) pinKasir = '';
      showNotif(res.msg || 'Gagal menyimpan produk.', 'error');
      return;
    }
    showNotif(res.msg || 'Produk tersimpan.', 'success');
    resetFormProduk();
    muatProduk();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = isEdit ? 'Simpan Perubahan' : 'Tambah Produk';
    showNotif((err && err.message) || 'Gagal menyimpan produk. Periksa koneksi lalu coba lagi.', 'error');
  }
}

async function hapusProdukByIdx(idx) {
  const p = kelolaProdMatches[idx];
  if (!p) return;
  const yakin = confirm('Hapus produk "' + p.nama + '" (ID: ' + p.id + ') dari katalog?\nRiwayat penjualan sebelumnya tetap aman.');
  if (!yakin) return;

  try {
    const res = await apiPost('hapusProduk', { idProduk: p.id, pin: pinKasir });
    if (!res.ok && String(res.msg || '').includes('PIN')) pinKasir = '';
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      if (prodEditId === p.id) resetFormProduk();
      cart = cart.filter(x => x.id !== p.id);
      restockCart = restockCart.filter(x => x.id !== p.id);
      if (opnameSelectedId === p.id) {
        opnameSelectedId = '';
        syncOpnameSelectedBox();
      }
      renderKeranjang();
      renderRestockCart();
      muatProduk();
    }
  } catch (err) {
    showNotif((err && err.message) || 'Gagal menghapus produk. Periksa koneksi lalu coba lagi.', 'error');
  }
}

function renderKelolaProdukList() {
  const q = (document.getElementById('kelolaProdCari').value || '').toLowerCase().trim();
  kelolaProdMatches = allProduk
    .filter(p => {
      const txt = String(p.nama || '').toLowerCase() + ' ' + String(p.id || '').toLowerCase() + ' ' + String(p.kategori || '').toLowerCase();
      return txt.includes(q);
    })
    .sort((a, b) => {
      const aSub = isSubsidiCat(a.kategori) ? 0 : 1;
      const bSub = isSubsidiCat(b.kategori) ? 0 : 1;
      if (aSub !== bSub) return aSub - bSub;
      return String(a.nama || '').localeCompare(String(b.nama || ''));
    });

  document.getElementById('kelolaProdCount').textContent = kelolaProdMatches.length + ' produk';
  const box = document.getElementById('kelolaProdList');
  if (!kelolaProdMatches.length) {
    box.innerHTML = '<div class="muted-note">Produk tidak ditemukan.</div>';
    return;
  }

  box.innerHTML = kelolaProdMatches.map((p, idx) => {
    const subsidi = isSubsidiCat(p.kategori);
    const thumb = p.foto
      ? `<img src="${esc(p.foto)}" alt="${esc(p.nama)}" onerror="handleMiniImgError(this)">`
      : PLACEHOLDER_SVG;
    return `
      <div class="prod-manage-row">
        <div class="prod-manage-left">
          <div class="prod-mini-thumb">${thumb}</div>
          <div class="sr-info">
            <div class="sr-title">${esc(p.nama)}</div>
            <div class="sr-sub">
              <span>${esc(p.id)}</span>
              <span class="prod-badge inline${subsidi ? ' subsidi' : ''}">${esc(p.kategori)}</span>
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

// ---- KELOLA 4: STOK OPNAME ----
function renderCariOpname() {
  const q = (document.getElementById('opnameCari').value || '').toLowerCase().trim();
  const allMatched = allProduk
    .filter(p => {
      const txt = String(p.nama || '').toLowerCase() + ' ' + String(p.id || '').toLowerCase() + ' ' + String(p.kategori || '').toLowerCase();
      return txt.includes(q);
    })
    .sort((a, b) => {
      const aSub = isSubsidiCat(a.kategori) ? 0 : 1;
      const bSub = isSubsidiCat(b.kategori) ? 0 : 1;
      if (aSub !== bSub) return aSub - bSub;
      return String(a.nama || '').localeCompare(String(b.nama || ''));
    });

  opnameMatches = allMatched.slice(0, 40);
  document.getElementById('opnameCountMeta').textContent =
    allMatched.length ? `Menampilkan ${opnameMatches.length} dari ${allMatched.length} produk` : '0 produk cocok';

  const box = document.getElementById('opnameHasilCari');
  if (!opnameMatches.length) {
    box.innerHTML = '<div class="sr-item" style="color:#64748b;">Produk tidak ditemukan.</div>';
    return;
  }

  box.innerHTML = opnameMatches.map((p, idx) => `
    <div class="sr-item">
      <div class="sr-info">
        <div class="sr-title">${esc(p.nama)}</div>
        <div class="sr-sub">
          <span>${esc(p.id)}</span>
          ${stokPillHtml(p.stok, true)}
        </div>
      </div>
      <button type="button" class="sr-btn secondary" onclick="pilihProdukOpnameByIdx(${idx})">Pilih</button>
    </div>
  `).join('');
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
  const p = allProduk.find(x => x.id === opnameSelectedId);
  if (!p) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  document.getElementById('opnameSelectedInfo').innerHTML =
    `<strong style="font-size:14px;">${esc(p.nama)}</strong>` +
    `<div class="sr-sub" style="margin-top:3px;"><span>ID: ${esc(p.id)}</span><span>Stok sistem saat ini: <strong>${p.stok}</strong></span></div>`;
  updateOpnamePreview();
}

function updateOpnamePreview() {
  const p = allProduk.find(x => x.id === opnameSelectedId);
  const prevEl = document.getElementById('opnamePreview');
  const btn = document.getElementById('btnSimpanOpname');
  const raw = document.getElementById('opnameFisik').value;

  if (!p || raw === '') {
    prevEl.innerHTML = '<span class="preview-pill neutral">Masukkan jumlah stok fisik aktual</span>';
    btn.disabled = true;
    return;
  }

  const fisik = parseInt(raw, 10);
  if (Number.isNaN(fisik) || fisik < 0) {
    prevEl.innerHTML = '<span class="preview-pill minus">Angka harus 0 atau lebih</span>';
    btn.disabled = true;
    return;
  }

  const selisih = fisik - p.stok;
  if (selisih === 0) {
    prevEl.innerHTML = `<span class="preview-pill neutral">Stok sama (${p.stok}) — tidak ada perubahan</span>`;
    btn.disabled = true;
    return;
  }

  const sign = selisih > 0 ? '+' + selisih : String(selisih);
  prevEl.innerHTML = `<span class="preview-pill${selisih < 0 ? ' minus' : ''}">${p.stok} → ${fisik} (Selisih: ${sign})</span>`;
  btn.disabled = false;
}

async function simpanOpnameForm() {
  const p = allProduk.find(x => x.id === opnameSelectedId);
  if (!p) return showNotif('Pilih produk terlebih dahulu.', 'error');

  const fisik = parseInt(document.getElementById('opnameFisik').value, 10);
  if (Number.isNaN(fisik) || fisik < 0) return showNotif('Masukkan stok fisik 0 atau lebih.', 'error');
  if (fisik === p.stok) return showNotif('Stok fisik sama dengan stok sistem.', 'error');

  const tgl = document.getElementById('opnameTanggal').value;
  const alasan = document.getElementById('opnameAlasan').value;
  const btn = document.getElementById('btnSimpanOpname');

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await apiPost('simpanOpname', {
      idProduk: p.id,
      stokFisik: fisik,
      tglInput: tgl,
      alasan: alasan,
      pin: pinKasir
    });
    btn.textContent = 'Simpan Penyesuaian Stok';
    if (!res.ok && String(res.msg || '').includes('PIN')) pinKasir = '';
    showNotif(res.msg || 'Selesai.', res.ok ? 'success' : 'error');
    if (res.ok) {
      document.getElementById('opnameAlasan').value = '';
      opnameSelectedId = '';
      syncOpnameSelectedBox();
      muatProduk();
      muatRiwayatStokKelola();
    } else {
      updateOpnamePreview();
    }
  } catch (err) {
    btn.textContent = 'Simpan Penyesuaian Stok';
    updateOpnamePreview();
    showNotif((err && err.message) || 'Gagal menyimpan opname. Periksa koneksi lalu coba lagi.', 'error');
  }
}

// ---- REKAP WHATSAPP & HAPUS TRANSAKSI (LAPORAN) ----
function buildTeksRekapWA() {
  if (!lastLaporanData) return '';
  const r = lastLaporanData;
  const tglLabel = formatTanggalID(r.tanggal);
  const lines = [
    '*REKAP PENJUALAN HARIAN*',
    'Gerai KDKMP Desa Taman Endah',
    'Tanggal: ' + tglLabel,
    '',
    'Total Omzet: ' + rp(r.omzetHari),
    'Item Terjual: ' + r.itemHari,
    'Jenis Produk: ' + r.jumlahJenis
  ];

  if (r.transaksi && r.transaksi.length) {
    lines.push('', '*Rincian Penjualan:*');
    r.transaksi.forEach(t => {
      const note = t.catatan ? ' (' + t.catatan + ')' : '';
      lines.push('• ' + t.nama + ' — ' + t.qty + 'x (' + rp(t.total) + ')' + note);
    });
  } else {
    lines.push('', '_Belum ada penjualan pada tanggal ini._');
  }

  if (r.chart) {
    lines.push(
      '',
      '*Ringkasan ' + r.chart.rangeLabel + ':*',
      'Total: ' + rp(r.chart.totalRentang) + ' | ' + r.chart.avgLabel + ': ' + rp(r.chart.rataRataRentang)
    );
  }

  if (r.stokAlert && r.stokAlert.length) {
    lines.push('', '*Perlu Restock:*');
    r.stokAlert.slice(0, 10).forEach(s => {
      const status = s.stok <= 0 ? 'Habis' : 'Sisa ' + s.stok;
      lines.push('• ' + s.nama + ' (' + status + ')');
    });
  }

  return lines.join('\n');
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

function salinRekapWA() {
  if (!lastLaporanData) return showNotif('Tunggu data laporan selesai dimuat.', 'error');
  const teks = buildTeksRekapWA();
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(teks)
      .then(() => showNotif('Rekap berhasil disalin! Silakan tempel di grup WhatsApp.', 'success'))
      .catch(() => {
        if (fallbackCopy(teks)) showNotif('Rekap berhasil disalin! Silakan tempel di grup WhatsApp.', 'success');
        else showNotif('Gagal menyalin otomatis. Gunakan tombol Kirim WA.', 'error');
      });
    return;
  }
  if (fallbackCopy(teks)) {
    showNotif('Rekap berhasil disalin! Silakan tempel di grup WhatsApp.', 'success');
  } else {
    showNotif('Gagal menyalin otomatis. Gunakan tombol Kirim WA.', 'error');
  }
}

function kirimRekapWA() {
  if (!lastLaporanData) return showNotif('Tunggu data laporan selesai dimuat.', 'error');
  window.open('https://wa.me/?text=' + encodeURIComponent(buildTeksRekapWA()), '_blank', 'noopener,noreferrer');
}

async function hapusTrx(idx) {
  if (!lastLaporanData || !lastLaporanData.transaksi[idx]) return;
  const t = lastLaporanData.transaksi[idx];
  const yakin = confirm('Hapus "' + t.qty + 'x ' + t.nama + '" (' + rp(t.total) + ')?\nStok produk akan dikembalikan otomatis.');
  if (!yakin) return;

  let pinPakai = pinKasir;
  if (!pinPakai) {
    const input = prompt('Masukkan PIN Pengelola untuk menghapus entri:');
    if (!input) return;
    pinPakai = input.trim();
  }

  const btn = document.getElementById('btnHapus-' + idx);
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Menghapus...';
  }

  try {
    const res = await apiPost('hapusPenjualan', {
      rowIdx: t.rowIdx,
      waktu: t.waktu,
      tanggal: t.tanggal,
      idProduk: t.idProduk,
      qty: t.qty,
      pin: pinPakai
    });
    if (!res.ok) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Hapus';
      }
      if (String(res.msg || '').includes('PIN')) pinKasir = '';
      showNotif(res.msg || 'Gagal menghapus entri.', 'error');
      return;
    }
    pinKasir = pinPakai;
    showNotif(res.msg || 'Entri berhasil dihapus.', 'success');
    muatProduk();
    muatLaporan();
  } catch (err) {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Hapus';
    }
    showNotif((err && err.message) || 'Gagal menghapus entri. Periksa koneksi lalu coba lagi.', 'error');
  }
}

// ---- GRAFIK & LAPORAN ----
const barValueLabelPlugin = {
  id: 'barValueLabel',
  afterDatasetsDraw(chart) {
    const dataset = chart.data.datasets[0];
    const meta = chart.getDatasetMeta(0);
    if (!dataset || !meta || meta.hidden) return;

    const vals = dataset.data.map(v => Number(v) || 0);
    const maxVal = Math.max(0, ...vals);
    if (maxVal <= 0) return;

    const isDense = vals.length > 12;
    const ctx = chart.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#334155';
    ctx.font = '700 10px system-ui, -apple-system, sans-serif';

    meta.data.forEach((bar, idx) => {
      const val = vals[idx];
      if (val <= 0) return;
      if (isDense && val < maxVal) return;
      ctx.fillText(formatShortRp(val), bar.x, Math.max(bar.y - 4, 12));
    });
    ctx.restore();
  }
};

async function muatLaporan() {
  const tgl = document.getElementById('tglLaporan').value || getLocalTodayStr();
  const rentang = document.getElementById('rentangGrafik').value;
  const listEl = document.getElementById('lap-list');
  listEl.textContent = 'Memuat data laporan...';

  try {
    const r = await apiPost('getLaporan', {
      targetDate: tgl,
      rentang: rentang,
      pin: pinLaporan
    });

    if (!r || !r.ok) {
      if (r && String(r.msg || '').includes('PIN')) pinLaporan = '';
      showNotif((r && r.msg) || 'Akses ditolak.', 'error');
      listEl.textContent = 'Akses ditolak.';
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
    showNotif((err && err.message) || 'Gagal mengambil data laporan dari spreadsheet.', 'error');
  }
}

function renderGrafikOmzet(c) {
  const canvas = document.getElementById('chartOmzet');
  const emptyEl = document.getElementById('chartOmzetEmpty');
  if (typeof Chart === 'undefined') {
    canvas.classList.add('hidden');
    emptyEl.textContent = 'Library grafik sedang dimuat. Silakan klik Refresh.';
    emptyEl.classList.remove('hidden');
    return;
  }

  canvas.classList.remove('hidden');
  emptyEl.classList.add('hidden');

  const hasPositive = c.values.some(v => Number(v) > 0);
  const isDense = c.labels.length > 12;

  if (chartOmzetInst) chartOmzetInst.destroy();
  chartOmzetInst = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: c.labels,
      datasets: [{
        label: 'Omzet',
        data: c.values,
        backgroundColor: '#991b1b',
        hoverBackgroundColor: '#7f1d1d',
        borderRadius: 5,
        maxBarThickness: 44
      }]
    },
    plugins: [barValueLabelPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 20, right: 6 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(ctx) { return 'Omzet: ' + rp(ctx.parsed.y); }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: '#475569', maxRotation: 0, autoSkip: true, maxTicksLimit: isDense ? 8 : 12 }
        },
        y: {
          beginAtZero: true,
          suggestedMax: hasPositive ? undefined : 100000,
          grid: { color: '#f1f5f9' },
          ticks: { color: '#475569', font: { size: 11 }, maxTicksLimit: 6, callback: function(v) { return formatShortRp(v); } }
        }
      }
    }
  });
}

function renderTopProduk(topProduk, rangeLabel) {
  const box = document.getElementById('topChartBox');
  const canvas = document.getElementById('chartTop');
  const emptyEl = document.getElementById('chartTopEmpty');
  const listEl = document.getElementById('topProdukList');

  if (!topProduk || !topProduk.length) {
    if (chartTopInst) { chartTopInst.destroy(); chartTopInst = null; }
    box.classList.add('hidden');
    listEl.innerHTML = '';
    emptyEl.textContent = 'Belum ada penjualan pada ' + rangeLabel.toLowerCase() + '.';
    emptyEl.classList.remove('hidden');
    return;
  }

  if (typeof Chart === 'undefined') {
    box.classList.add('hidden');
    emptyEl.textContent = 'Library grafik sedang dimuat. Silakan klik Refresh.';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  box.classList.remove('hidden');

  const totalQty = topProduk.reduce((sum, x) => sum + (Number(x.qty) || 0), 0);

  if (chartTopInst) chartTopInst.destroy();
  chartTopInst = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: topProduk.map(x => x.nama),
      datasets: [{ data: topProduk.map(x => x.qty), backgroundColor: CHART_COLORS, borderColor: '#ffffff', borderWidth: 2 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              const item = topProduk[ctx.dataIndex];
              return ' ' + item.qty + ' terjual (' + rp(item.total) + ')';
            }
          }
        }
      }
    }
  });

  listEl.innerHTML = topProduk.map((item, idx) => {
    const pct = totalQty > 0 ? Math.round((item.qty / totalQty) * 100) : 0;
    const color = CHART_COLORS[idx % CHART_COLORS.length];
    return `
      <div class="top-row">
        <div class="top-left">
          <span class="top-dot" style="background:${color};"></span>
          <span class="top-name" title="${esc(item.nama)}">${esc(item.nama)}</span>
        </div>
        <div class="top-right">
          <span class="top-qty">${item.qty}x</span>
          <span class="top-pct">${pct}%</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderRincianTransaksi(transaksi, tglID) {
  const listEl = document.getElementById('lap-list');
  if (!transaksi || !transaksi.length) {
    listEl.innerHTML = '<div class="muted-note">Belum ada penjualan tercatat pada ' + esc(tglID) + '.</div>';
    return;
  }

  listEl.innerHTML = transaksi.map((t, idx) => {
    const metaParts = [t.waktu];
    if (t.catatan) metaParts.push(t.catatan);
    return `
      <div class="trx-item">
        <div class="trx-left">
          <strong>${esc(t.qty)}x ${esc(t.nama)}</strong>
          <div class="trx-meta">${esc(metaParts.join(' • '))}</div>
        </div>
        <div class="trx-right">
          <span class="trx-total">${rp(t.total)}</span>
          <button type="button" id="btnHapus-${idx}" class="btn-hapus-trx" onclick="hapusTrx(${idx})">Hapus</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderStokAlert(items) {
  const chip = document.getElementById('stokAlertCount');
  const listEl = document.getElementById('stokAlertList');

  if (!items || !items.length) {
    chip.textContent = 'Aman';
    chip.className = 'count-chip ok';
    listEl.innerHTML = '<div class="muted-note">Semua stok produk dalam kondisi aman (di atas 5).</div>';
    return;
  }

  chip.textContent = items.length + ' produk';
  chip.className = 'count-chip warn';

  listEl.innerHTML = items.map(s => `
    <div class="mini-row">
      <div>
        <div class="mini-title">${esc(s.nama)}</div>
        <div class="mini-meta">${esc(s.kategori)}</div>
      </div>
      ${stokPillHtml(s.stok, false)}
    </div>
  `).join('');
}

// Inisialisasi awal
initLogo();
updateStatusToko();
updateFilterControls();
updateCartTotalsUI();
updateRestockTotalsUI();
updateFotoPreview();

const todayStr = getLocalTodayStr();
document.getElementById('tglLaporan').value = todayStr;
document.getElementById('kasirTanggal').value = todayStr;
document.getElementById('restockTanggal').value = todayStr;
document.getElementById('opnameTanggal').value = todayStr;

muatProduk();
