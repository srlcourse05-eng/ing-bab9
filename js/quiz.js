const grafik = (g, pilih) => `<svg viewBox="0 0 320 ${g.length * 32}" width="100%" role="img" aria-label="Diagram perbandingan">${g.map(([n, v], i) =>
  `<text x="0" y="${i * 32 + 20}" font-size="15">${n}</text><rect x="90" y="${i * 32 + 6}" width="${v * 2.2}" height="20" rx="4" fill="${i === pilih ? '#f5b400' : '#4aa3d8'}"/>`).join('')}</svg>`;

async function kuis(p) {
  app.innerHTML = '<p class="card">Memuat soal...</p>';
  let d;
  try { d = await api(p === 4 ? 'asesmenSoal' : 'quizSoal', { token: token(), p }); }
  catch (e) { alert(e.message); return beranda(); }
  const jawab = d.soal.map(() => '');
  const idKirim = crypto.randomUUID();
  let n = 0;
  function tampil() {
    const q = d.soal[n], isi = jawab.filter(x => x !== '').length;
    app.innerHTML = `<section class="card"><h2>${p === 4 ? 'Final Assessment – Superlative Adjectives' : 'Kuis Pertemuan ' + p}</h2><p>${p === 4 ? 'Hanya dapat dikirim satu kali.' : 'Riwayat nilai: ' + (d.riwayat.join(', ') || 'belum ada')}</p>
    <p>Soal ${n + 1} dari ${d.soal.length} · ${q.tingkat} · Terjawab ${isi}</p><progress max="${d.soal.length}" value="${isi}"></progress>
    <div>${d.soal.map((_, i) => `<button class="chip no${jawab[i] !== '' ? ' isi' : ''}" data-n="${i}" ${i === n ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>
    <h3>${esc(q.tanya)}</h3>${q.gambar ? grafik(q.gambar) : ''}
    ${q.pilihan ? q.pilihan.map((o, i) => `<button class="opsi${jawab[n] === i ? ' pilih' : ''}" data-o="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')
      : `<input id="isian" aria-label="Jawaban" maxlength="100" autocomplete="off" value="${esc(jawab[n])}">`}
    <button class="btn alt" id="prev" ${n ? '' : 'disabled'}>Sebelumnya</button>
    <button class="btn alt" id="next" ${n < d.soal.length - 1 ? '' : 'disabled'}>Selanjutnya</button>
    <button class="btn" id="kumpul">Kirim Jawaban</button><p id="pesan" role="alert"></p></section>`;
    const ke = i => { n = i; tampil(); };
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => ke(+b.dataset.n));
    app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { jawab[n] = +b.dataset.o; tampil(); });
    if ($('isian')) $('isian').oninput = e => { jawab[n] = e.target.value.trim(); };
    $('prev').onclick = () => ke(n - 1);
    $('next').onclick = () => ke(n + 1);
    $('kumpul').onclick = e => {
      const kosong = jawab.filter(x => x === '').length;
      if (kosong) return pesan(`Masih ada ${kosong} soal belum dijawab.`);
      if (!confirm('Kirim jawaban sekarang?')) return;
      kirim(e.target, async () => hasil(await api(p === 4 ? 'asesmenKirim' : 'quizKirim', { token: token(), p, jawaban: jawab, requestId: idKirim })));
    };
  }
  function hasil(h) {
    const kategori = h.nilai >= 90 ? 'Istimewa' : h.nilai >= 80 ? 'Sangat Baik' : h.nilai >= 70 ? 'Baik' : h.nilai >= 60 ? 'Perlu Latihan' : 'Perlu Bimbingan';
    app.innerHTML = `<section class="card"><h2>Nilai: ${h.nilai} – ${kategori}</h2><p>Benar ${h.benar} · Salah ${h.salah}</p>
    ${p === 4 ? `<p><b>${h.tuntas ? 'Tuntas' : 'Belum Tuntas'}</b> (batas ${h.batas})</p><h3>Penguasaan Materi</h3><ul>${h.analisis.map(a => `<li>${a.topik}: ${a.persen}%${a.persen < h.batas ? ' – pelajari ulang' : ''}</li>`).join('')}</ul>` : ''}
    <h3>Pembahasan</h3><ol>${h.detail.map((x, i) => `<li>${esc(d.soal[i].tanya)}<br><b>${x.benar ? 'Benar' : 'Salah'}</b>. Kunci: ${esc(x.kunci)}. ${esc(x.bahas)}</li>`).join('')}</ol>
    <h3>Refleksi</h3><p>Kata superlative mana yang masih sulit bagimu? Coba ucapkan satu kalimat dengan kata itu.</p>
    <button class="btn alt" id="lagi" ${p === 4 ? 'hidden' : ''}>Ulangi Kuis</button><button class="btn" id="rumah">Beranda</button></section>`;
    $('lagi').onclick = () => kuis(p); $('rumah').onclick = beranda;
    scrollTo(0, 0);
  }
  d.hasil ? hasil(d.hasil) : tampil();
}
