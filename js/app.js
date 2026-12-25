const app = document.getElementById('app');
const token = () => sessionStorage.getItem('token');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PERTEMUAN = [
  ['Mengenal Superlative Adjectives', 'the + -est', '🔤'],
  ['Hewan dan Benda dengan Sifat Paling', 'The biggest, tallest, fastest, smallest', '🔍'],
  ['Mini Poster & Asesmen Sumatif', 'My Superlative Animals and Things', '🎨']
];
const banner = '<img class="banner" src="assets/images/savana.webp" alt="Gajah, jerapah, rusa, cheetah, dan hewan kecil di savana" onerror="this.hidden=true">';
let requestId = crypto.randomUUID();

function login() {
  const pernah = localStorage.getItem('pernah');
  app.innerHTML = `<section class="card login">${banner}
  <h1>THE ELEPHANT IS THE BIGGEST</h1><p>English Digital Book – Grade 5</p>
  <label for="nama">Nama Pengguna</label><input id="nama" maxlength="40" autocomplete="off">
  <button class="btn" id="mulai">Mulai Belajar</button>
  <button class="btn alt" id="buka">${pernah ? 'Lanjutkan Belajar' : 'Sudah punya kode?'}</button>
  <div id="lanjut" hidden><label for="kode">Kode Siswa</label><input id="kode" maxlength="8" autocomplete="off">
  <button class="btn" id="masuk">Masuk</button></div>
  <p id="pesan" role="alert"></p></section>`;
  $('buka').onclick = () => { $('lanjut').hidden = false; $('kode').focus(); };
  $('mulai').onclick = e => {
    const nama = $('nama').value.trim();
    if (nama.length < 2) return pesan('Isi nama pengguna terlebih dahulu (minimal 2 huruf).');
    kirim(e.target, async () => {
      const d = await api('register', { nama, requestId });
      requestId = crypto.randomUUID();
      simpan(d.token);
      app.innerHTML = `<section class="card login"><h2>Catat kode siswamu!</h2><p class="kode">${esc(d.kode)}</p>
      <p>Kode ini dipakai untuk melanjutkan belajar.</p><button class="btn" id="ok">Sudah saya catat</button></section>`;
      $('ok').onclick = beranda;
    });
  };
  $('masuk').onclick = e => {
    const kode = $('kode').value.trim();
    if (!kode) return pesan('Isi kode siswa terlebih dahulu.');
    kirim(e.target, async () => { simpan((await api('resume', { kode })).token); await beranda(); });
  };
}

const $ = id => document.getElementById(id);
const pesan = t => { $('pesan').textContent = t; };
const simpan = t => { sessionStorage.setItem('token', t); localStorage.setItem('pernah', '1'); };

async function kirim(btn, fn) {
  btn.disabled = true; pesan('Memproses...');
  try { await fn(); } catch (e) { if ($('pesan')) pesan(e.message); }
  btn.disabled = false;
}

async function beranda() {
  app.innerHTML = '<p class="card">Memuat...</p>';
  let d;
  try { d = await api('home', { token: token() }); }
  catch (e) {
    if (e.message === 'SESI_HABIS') { sessionStorage.clear(); return login(); }
    app.innerHTML = `<section class="card"><p>${esc(e.message)}</p><button class="btn" id="ulang">Coba lagi</button></section>`;
    $('ulang').onclick = beranda; return;
  }
  const total = Math.round(d.progres.reduce((a, b) => a + b, 0) / 3);
  app.innerHTML = `<section class="card">${banner}<h2>Welcome, ${esc(d.nama)}!</h2>
  <h1>THE ELEPHANT IS THE BIGGEST</h1><p>Superlative Adjectives – English Grade 5</p>
  <h3>Tujuan Pembelajaran</h3><p>Memahami pola the + adjective-est, mengenali hewan dan benda dengan sifat paling, serta menulis kalimat sederhana.</p>
  <p>Progres belajar: <b>${total}%</b> · Rata-rata kuis: <b>${d.rata ?? 'belum ada'}</b></p>
  <progress max="100" value="${total}"></progress></section>
  <div class="grid">${PERTEMUAN.map((m, i) => `<article class="card"><div class="ikon">${m[2]}</div>
  <small>PERTEMUAN ${i + 1} · 2 JP</small><h3>${m[0]}</h3><p>${m[1]}</p>
  <p><b>${d.progres[i] >= 100 ? 'Selesai' : d.progres[i] ? 'Sedang Belajar' : 'Belum Mulai'}</b> · ${d.progres[i]}%</p>
  <progress max="100" value="${d.progres[i]}"></progress>${`<button class="btn" data-buka="${i}">${d.progres[i] ? 'Buka Materi Lagi' : 'Buka Materi'}</button>` + (d.progres[i] >= 60 ? `<button class="btn alt" data-kuis="${i + 1}">Kerjakan Kuis</button>` : '')}</article>`).join('')}</div>
  ${d.progres[2] >= 100 ? '<button class="btn" id="akhir">Final Assessment</button>' : ''}
  <button class="btn alt" id="keluar">Keluar</button>`;
  app.querySelectorAll('[data-buka]').forEach(x => x.onclick = () => {
    const i = +x.dataset.buka;
    d.progres[i] ? [materi, materi2, proyek][i]() : awal(i + 1);
  });
  app.querySelectorAll('[data-kuis]').forEach(x => x.onclick = () => kuis(+x.dataset.kuis));
  if ($('akhir')) $('akhir').onclick = () => kuis(4);
  $('keluar').onclick = async () => {
    try { await api('logout', { token: token() }); } catch (e) { /* sesi lokal tetap dihapus */ }
    sessionStorage.clear(); login();
  };
}

$('layar').hidden = !document.fullscreenEnabled;
$('layar').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
token() ? beranda() : login();
