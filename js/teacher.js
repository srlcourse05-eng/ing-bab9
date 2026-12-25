const app = document.getElementById('app');
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const tk = () => sessionStorage.getItem('guru');
const KOLOM = [['nama','Nama'],['progres','Progres %'],['awal1','Awal 1'],['awal2','Awal 2'],['awal3','Awal 3'],['kuis1','Kuis 1'],['kuis2','Kuis 2'],['kuis3','Kuis 3'],['proyek','Proyek'],['sumatif','Sumatif']];

async function jalankan(fn) {
  try { await fn(); }
  catch (e) {
    if (e.message === 'SESI_HABIS') { sessionStorage.removeItem('guru'); return masuk(); }
    alert(e.message);
  }
}

function masuk() {
  app.innerHTML = `<section class="card login"><h2>Dashboard Guru</h2><label for="pw">Password</label><input id="pw" type="password">
  <button class="btn" id="ok">Masuk</button></section>`;
  $('ok').onclick = () => jalankan(async () => {
    sessionStorage.setItem('guru', (await api('guruMasuk', { password: $('pw').value })).token);
    await rekap();
  });
}

async function rekap() {
  const d = await api('guruRekap', { token: tk() });
  const selesai = d.siswa.filter(s => s.sumatif !== '');
  const tuntas = selesai.filter(s => s.sumatif >= d.batas).length;
  const rata = k => { const n = d.siswa.map(s => s[k]).filter(v => v !== '').map(Number); return n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : '-'; };
  app.innerHTML = `<section class="card"><h2>Rekap Nilai Kelas</h2>
  <p>${d.siswa.length} siswa · Tuntas ${tuntas} · Belum tuntas ${selesai.length - tuntas} · Belum asesmen ${d.siswa.length - selesai.length}</p>
  <label for="batas">Batas ketuntasan</label><input id="batas" type="number" min="0" max="100" value="${d.batas}"><button class="chip" id="ubah">Simpan Batas</button>
  <label for="cari">Cari nama</label><input id="cari">
  <div style="overflow-x:auto"><table><thead><tr>${KOLOM.map(k => `<th>${k[1]}</th>`).join('')}</tr></thead>
  <tbody>${d.siswa.map(s => `<tr data-nama="${esc(s.nama.toLowerCase())}">${KOLOM.map(([k]) => k === 'nama' ? `<td><button class="chip" data-id="${s.id}">${esc(s.nama)}</button><br><small>${s.id}</small></td>` : `<td>${esc(s[k])}</td>`).join('')}</tr>`).join('')}
  <tr><th>Rata-rata kelas</th>${KOLOM.slice(1).map(([k]) => `<th>${rata(k)}</th>`).join('')}</tr></tbody></table></div>
  <button class="btn" id="csv">Ekspor CSV</button><button class="btn alt" id="cetak">Cetak Rekap</button><button class="btn alt" id="keluar">Keluar</button></section>`;
  $('cari').oninput = e => app.querySelectorAll('[data-nama]').forEach(r => { r.hidden = !r.dataset.nama.includes(e.target.value.toLowerCase()); });
  $('ubah').onclick = () => jalankan(async () => { await api('guruBatas', { token: tk(), nilai: $('batas').value }); await rekap(); });
  $('cetak').onclick = () => print();
  $('keluar').onclick = () => { sessionStorage.removeItem('guru'); masuk(); };
  $('csv').onclick = () => {
    const sel = v => { let t = String(v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
    const isi = [KOLOM.map(k => k[1])].concat(d.siswa.map(s => KOLOM.map(k => s[k[0]]))).map(r => r.map(sel).join(',')).join('\r\n');
    Object.assign(document.createElement('a'), { download: 'rekap-nilai.csv', href: URL.createObjectURL(new Blob(['\ufeff' + isi], { type: 'text/csv' })) }).click();
  };
  app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => jalankan(() => detail(d.siswa.find(s => s.id === b.dataset.id))));
}

async function detail(s) {
  const d = await api('guruDetail', { token: tk(), id: s.id });
  const soal = { P1: SOAL_AWAL, P2: AWAL2, P3: AWAL3 };
  app.innerHTML = `<button class="btn alt" id="kembali">Kembali</button><section class="card"><h2>${esc(s.nama)}</h2>
  <h3>Pengetahuan Awal</h3>${d.awal.map(a => `<h4>${a.m} – ${a.status}</h4><ol>${a.jawaban.map((j, i) => `<li>${esc(soal[a.m][i])}<br><b>${esc(j)}</b></li>`).join('')}</ol>
  <label>Nilai (0-100)</label><input type="number" id="n${a.m}" value="${a.nilai}"><button class="chip" data-m="${a.m}">Verifikasi</button>`).join('') || '<p>Belum ada.</p>'}
  <h3>Proyek</h3>${d.proyek ? `<p><b>${esc(d.proyek.judul)}</b><br>Gambar: ${esc(d.proyek.gambar.join(', '))}<br>${d.proyek.kalimat.map(esc).join('<br>')}</p>
  ${[['Superlative',30],['Kesesuaian gambar',25],['Ejaan',20],['Kelengkapan',15],['Kerapian dan kreativitas',10]].map((r, i) => `<label>${r[0]} (maks ${r[1]})</label><input type="number" id="r${i}" max="${r[1]}" value="${[d.proyek.skor.superlative, d.proyek.skor.kesesuaian, '', d.proyek.skor.kelengkapan, ''][i]}">`).join('')}
  <button class="chip" id="nilai">Simpan Nilai Proyek</button>` : '<p>Belum ada.</p>'}
  <h3>Jawaban Kuis</h3><details><summary>${d.kuis.length} jawaban (pilihan: 0=A, 1=B, 2=C, 3=D)</summary>${d.kuis.map(k => `<p>${k[1]} no ${k[0]}: ${esc(k[2])} ${k[3] ? '✓' : '✗'}</p>`).join('')}</details>
  <h3>Jawaban Asesmen</h3><details><summary>${d.akhir.length} jawaban</summary>${d.akhir.map(k => `<p>No ${k[0]}: ${esc(k[1])} ${k[2] ? '✓' : '✗'}</p>`).join('')}</details></section>`;
  $('kembali').onclick = () => jalankan(rekap);
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => jalankan(async () => {
    await api('guruNilaiAwal', { token: tk(), id: s.id, m: b.dataset.m, nilai: $('n' + b.dataset.m).value }); alert('Tersimpan.');
  }));
  if ($('nilai')) $('nilai').onclick = () => jalankan(async () => {
    const t = await api('guruNilaiProyek', { token: tk(), id: s.id, skor: [0, 1, 2, 3, 4].map(i => $('r' + i).value) }); alert('Nilai proyek: ' + t);
  });
}
tk() ? jalankan(rekap) : masuk();
