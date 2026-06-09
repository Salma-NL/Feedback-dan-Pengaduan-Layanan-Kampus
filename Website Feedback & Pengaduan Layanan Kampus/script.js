const JENIS_OPTIONS = [
  { value:'akademik',    label:'Layanan Akademik',        icon:'📚', color:'#1d4ed8' },
  { value:'administrasi', label:'Administrasi & Keuangan', icon:'🏛️', color:'#b45309' },
  { value:'fasilitas',    label:'Fasilitas & Sarana',      icon:'🏗️', color:'#6d28d9' },
  { value:'perpustakaan', label:'Perpustakaan',            icon:'📖', color:'#0e7490' },
  { value:'teknologi',    label:'Teknologi & Sistem Info', icon:'💻', color:'#374151' },
  { value:'keamanan',     label:'Keamanan & Ketertiban',   icon:'🔒', color:'#b91c1c' },
  { value:'kebersihan',   label:'Kebersihan & Lingkungan', icon:'🌿', color:'#166534' },
  { value:'lainnya',      label:'Lainnya',                 icon:'📝', color:'#6b7280' },
];

let laporan = [];
let jenisAktif = '';

// Buat tombol jenis laporan
function initJenisGrid() {
  const grid = document.getElementById('jenisGrid');
  if (!grid) return;
  
  JENIS_OPTIONS.forEach(function(opt) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'jenis-btn';
    btn.dataset.value = opt.value;
    btn.innerHTML = '<span class="jenis-icon">' + opt.icon + '</span><span>' + opt.label + '</span>';
    btn.addEventListener('click', function() {
      jenisAktif = opt.value;
      document.querySelectorAll('.jenis-btn').forEach(function(b) {
        const sel = b.dataset.value === opt.value;
        b.classList.toggle('selected', sel);
        b.style.borderColor     = sel ? opt.color : '';
        b.style.backgroundColor = sel ? opt.color + '12' : '';
        b.style.color           = sel ? opt.color : '';
      });
      document.getElementById('errJenis').style.display = 'none';
    });
    grid.appendChild(btn);
  });
}

// Ganti tab
function switchTab(tab) {
  const isForm = tab === 'form';
  document.getElementById('pageForm').style.display    = isForm ? '' : 'none';
  document.getElementById('pageRiwayat').style.display = isForm ? 'none' : '';
  document.getElementById('tabForm').classList.toggle('active', isForm);
  document.getElementById('tabRiwayat').classList.toggle('active', !isForm);
  if (!isForm) renderRiwayat();
}

// Counter karakter
function updateChar() {
  const len = document.getElementById('isi').value.length;
  const el  = document.getElementById('charCount');
  el.textContent = len + '/1000';
  el.classList.toggle('warn', len > 900);
  if (len >= 10) document.getElementById('errIsi').style.display = 'none';
}

// Validasi JavaScript
function validate() {
  let valid = true;
  const isi = document.getElementById('isi').value.trim();
  if (!jenisAktif) {
    document.getElementById('errJenis').style.display = 'block';
    valid = false;
  }
  if (isi.length < 10) {
    document.getElementById('errIsi').style.display  = 'block';
    document.getElementById('hintIsi').style.display = 'none';
    document.getElementById('isi').classList.add('error');
    valid = false;
  } else {
    document.getElementById('errIsi').style.display  = 'none';
    document.getElementById('hintIsi').style.display = '';
    document.getElementById('isi').classList.remove('error');
  }
  if (!document.getElementById('setuju').checked) {
    document.getElementById('errSetuju').style.display = 'block';
    document.getElementById('checkWrap').classList.add('error');
    valid = false;
  } else {
    document.getElementById('errSetuju').style.display = 'none';
    document.getElementById('checkWrap').classList.remove('error');
  }
  return valid;
}

// Submit form
function handleSubmit(e) {
  e.preventDefault();
  if (!validate()) return;
  const nama = document.getElementById('nama').value.trim() || 'Anonim';
  const isi  = document.getElementById('isi').value.trim();
  const info = JENIS_OPTIONS.find(function(j) { return j.value === jenisAktif; });
  const now  = new Date().toLocaleDateString('id-ID', {
    weekday:'short', day:'2-digit', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit'
  });
  laporan.unshift({ id: Date.now(), nama: nama, jenis: jenisAktif, info: info, isi: isi, waktu: now });
  updateBadge();
  resetForm();
  const banner = document.getElementById('successBanner');
  banner.style.display = 'flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(function() { banner.style.display = 'none'; }, 5000);
}

// Reset form
function resetForm() {
  document.getElementById('feedbackForm').reset();
  jenisAktif = '';
  document.querySelectorAll('.jenis-btn').forEach(function(b) {
    b.classList.remove('selected');
    b.style.borderColor = b.style.backgroundColor = b.style.color = '';
  });
  document.getElementById('charCount').textContent = '0/1000';
  document.getElementById('charCount').classList.remove('warn');
  ['errJenis','errIsi','errSetuju'].forEach(function(id) {
    document.getElementById(id).style.display = 'none';
  });
  document.getElementById('hintIsi').style.display  = '';
  document.getElementById('isi').classList.remove('error');
  document.getElementById('checkWrap').classList.remove('error');
}

function closeSuccess() { 
  document.getElementById('successBanner').style.display = 'none'; 
}

// Update badge & tab count
function updateBadge() {
  const n = laporan.length;
  const badge = document.getElementById('badgeTotal');
  badge.textContent = n + ' laporan masuk';
  badge.style.display = n > 0 ? '' : 'none';
  const tc = document.getElementById('tabCount');
  tc.textContent   = n;
  tc.style.display = n > 0 ? '' : 'none';
}

// Render riwayat
function renderRiwayat() {
  const filter   = document.getElementById('filterJenis').value;
  const filtered = filter ? laporan.filter(function(l){ return l.jenis === filter; }) : laporan;
  const jenisLabel = filter ? JENIS_OPTIONS.find(function(j){ return j.value === filter; }).label : '';
  document.getElementById('riwayatTitle').textContent =
    filtered.length + ' Laporan' + (jenisLabel ? ' · ' + jenisLabel : '');

  // Statistik
  const statsWrap = document.getElementById('statsWrap');
  if (laporan.length > 0) {
    statsWrap.style.display = '';
    const bars = document.getElementById('statsBars');
    bars.innerHTML = '';
    JENIS_OPTIONS.forEach(function(opt) {
      const count = laporan.filter(function(l){ return l.jenis === opt.value; }).length;
      if (!count) return;
      const pct = Math.round((count / laporan.length) * 100);
      bars.innerHTML +=
        '<div class="stat-row">' +
          '<div class="stat-label">' + opt.icon + ' ' + opt.label + '</div>' +
          '<div class="stat-bar-wrap"><div class="stat-bar" style="width:' + pct + '%;background:' + opt.color + '"></div></div>' +
          '<div class="stat-count">' + count + '</div>' +
        '</div>';
    });
  } else { statsWrap.style.display = 'none'; }

  // List
  const list = document.getElementById('riwayatList');
  if (laporan.length === 0) {
    list.innerHTML = '<div class="empty"><div class="empty-icon">📭</div><div class="empty-title">Belum ada laporan</div><p class="empty-sub">Kirim feedback pertama Anda melalui tab Kirim Feedback</p><button class="btn-submit" style="width:auto;padding:10px 28px" onclick="switchTab(\'form\')">Kirim Sekarang</button></div>';
    return;
  }
  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty"><div class="empty-icon">🔍</div><div class="empty-title">Tidak ada laporan untuk kategori ini</div><button class="btn-reset" onclick="document.getElementById(\'filterJenis\').value=\'\';renderRiwayat()">Tampilkan Semua</button></div>';
    return;
  }
  list.innerHTML = '<div class="list">' +
    filtered.map(function(e, i) {
      return '<div class="entry">' +
        '<div class="entry-num">' + (filtered.length - i) + '</div>' +
        '<div class="entry-body">' +
          '<div class="entry-meta">' +
            '<span class="entry-nama">' + esc(e.nama) + '</span>' +
            '<span class="entry-jenis" style="color:' + e.info.color + ';border-color:' + e.info.color + '44;background:' + e.info.color + '0f">' + e.info.icon + ' ' + e.info.label + '</span>' +
            '<span class="entry-status">✓ Diterima</span>' +
          '</div>' +
          '<p class="entry-isi">' + esc(e.isi) + '</p>' +
          '<div class="entry-waktu">🕐 ' + e.waktu + '</div>' +
        '</div></div>';
    }).join('') + '</div>';
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
          .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// inisialisasi grid setelah DOM selesai dimuat
document.addEventListener('DOMContentLoaded', initJenisGrid);