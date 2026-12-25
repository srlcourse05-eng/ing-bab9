const TEMA = {
  Animals: ['elephant','giraffe','cheetah','deer','rabbit','mouse','turtle','horse'],
  Things: ['pencil','ruler','book','bag','ball','bottle','tree','chair']
};

function proyek() {
  app.innerHTML = `<section class="card"><h2>Mini Poster – My Superlative Animals and Things</h2>
  <label for="tema">Tema</label><select id="tema"><option>Animals</option><option>Things</option></select>
  <label>Pilih 3 atau 4 gambar</label><div id="pilihan"></div>
  <label for="latar">Latar belakang</label><select id="latar"><option value="#bfe6fb">Langit</option><option value="#bfe3c0">Hutan</option><option value="#fff9ea">Krem</option><option value="#ffe08a">Savana</option></select>
  <label for="judul">Judul poster</label><input id="judul" maxlength="40" value="My Amazing Animals">
  <label for="penulis">Nama siswa</label><input id="penulis" maxlength="40">
  <p>Ketuk sifat untuk menambahkannya ke kalimat terakhir yang kamu pilih:</p>
  <div>${['biggest','smallest','tallest','shortest','fastest','slowest','longest','oldest'].map(w => `<button class="chip" data-sifat="${w}">${w}</button>`).join('')}</div>
  ${[0, 1, 2].map(i => `<label for="k${i}">Kalimat ${i + 1}</label><input id="k${i}" maxlength="60" placeholder="The ... is the ...">`).join('')}
  <canvas id="poster" width="800" height="1000" aria-label="Pratinjau poster"></canvas>
  <button class="btn" id="simpan">Simpan Proyek</button><button class="btn alt" id="cetak">Cetak Poster</button>
  <button class="btn alt" id="unduh">Unduh PNG</button><button class="btn alt" id="kembali">Beranda</button><p id="pesan" role="alert"></p></section>`;
  const cache = {};
  let dipilih = [], aktif = $('k0');
  const foto1 = n => cache[n] || (cache[n] = Object.assign(new Image(), { src: `assets/images/${n}.svg`, onload: gambar }));
  function gambar() {
    const c = $('poster'); if (!c) return;
    const x = c.getContext('2d');
    x.fillStyle = $('latar').value; x.fillRect(0, 0, 800, 1000);
    x.fillStyle = '#14264a'; x.textAlign = 'center';
    x.font = 'bold 50px system-ui'; x.fillText($('judul').value, 400, 80, 760);
    dipilih.forEach((n, i) => {
      const px = 40 + (i % 2) * 380, py = 130 + Math.floor(i / 2) * 300, img = foto1(n);
      x.fillStyle = '#fff'; x.fillRect(px, py, 340, 270);
      if (img.complete && img.naturalWidth) {
        const r = Math.min(320 / img.naturalWidth, 210 / img.naturalHeight), w = img.naturalWidth * r, h = img.naturalHeight * r;
        x.drawImage(img, px + (340 - w) / 2, py + 10 + (210 - h) / 2, w, h);
      }
      x.fillStyle = '#14264a'; x.font = 'bold 30px system-ui'; x.fillText(n, px + 170, py + 252);
    });
    x.font = '32px system-ui';
    [0, 1, 2].forEach(i => x.fillText($('k' + i).value, 400, 780 + i * 55, 760));
    x.font = '24px system-ui'; x.fillText('By: ' + $('penulis').value + ' · S.R.L Course', 400, 965, 760);
  }
  function daftar() {
    dipilih = [];
    $('pilihan').innerHTML = TEMA[$('tema').value].map(n => `<button class="chip" data-n="${n}" aria-pressed="false">${n}</button>`).join('');
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const n = b.dataset.n;
      if (dipilih.includes(n)) dipilih = dipilih.filter(v => v !== n);
      else if (dipilih.length < 4) dipilih.push(n);
      app.querySelectorAll('[data-n]').forEach(t => t.setAttribute('aria-pressed', dipilih.includes(t.dataset.n)));
      gambar();
    });
    gambar();
  }
  $('tema').onchange = daftar;
  ['latar', 'judul', 'penulis', 'k0', 'k1', 'k2'].forEach(id => { $(id).oninput = gambar; });
  [0, 1, 2].forEach(i => { $('k' + i).onfocus = () => { aktif = $('k' + i); }; });
  app.querySelectorAll('[data-sifat]').forEach(b => b.onclick = () => { aktif.value = (aktif.value.trim() + ' ' + b.dataset.sifat).trim(); gambar(); });
  $('kembali').onclick = beranda;
  $('cetak').onclick = () => print();
  $('unduh').onclick = () => Object.assign(document.createElement('a'), { download: 'poster.png', href: $('poster').toDataURL() }).click();
  $('simpan').onclick = e => kirim(e.target, async () => {
    const h = await api('project', { token: token(), judul: $('judul').value, gambar: dipilih, kalimat: [0, 1, 2].map(i => $('k' + i).value) });
    pesan(`Tersimpan. Skor otomatis sementara ${h.total} dari 70. Sisanya (ejaan 20, kerapian 10) dinilai guru. Kuis bisa dikerjakan dari beranda.`);
  });
  daftar();
}
