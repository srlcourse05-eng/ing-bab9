const foto = (f, nama) => `<figure><img src="assets/images/${f}.svg" alt="${nama}" onerror="this.hidden=true"><figcaption>${nama}</figcaption></figure>`;
const bicara = t => {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u);
};
/* tiga bentuk; yang berwarna kuning adalah yang "paling" */
const gbr = (ukuran, pilih) => `<svg viewBox="0 0 120 60" width="120" role="img" aria-label="perbandingan ukuran">${ukuran.map(([w, h], i) =>
  `<rect x="${i * 40 + 4}" y="${58 - h}" width="${w}" height="${h}" rx="3" fill="${i === pilih ? '#f5b400' : '#8fc9e8'}"/>`).join('')}</svg>`;
const B = [[30, 50], [20, 30], [10, 14]], T = [[14, 52], [14, 34], [14, 18]], L = [[34, 10], [22, 10], [10, 10]];
const KATA = [
  ['big', 'biggest', 'paling besar', B, 0, 'The elephant is the biggest.'],
  ['small', 'smallest', 'paling kecil', B, 2, 'The mouse is the smallest.'],
  ['tall', 'tallest', 'paling tinggi', T, 0, 'The giraffe is the tallest.'],
  ['short', 'shortest', 'paling pendek', T, 2, 'The rabbit is the shortest.'],
  ['fast', 'fastest', 'paling cepat', L, 0, 'The cheetah is the fastest.'],
  ['slow', 'slowest', 'paling lambat', L, 2, 'The turtle is the slowest.'],
  ['long', 'longest', 'paling panjang', L, 0, 'The red pencil is the longest.'],
  ['young', 'youngest', 'paling muda', T, 2, 'Dani is the youngest.'],
  ['old', 'oldest', 'paling tua', T, 0, 'Grandpa is the oldest.'],
  ['large', 'largest', 'paling besar', B, 0, 'This box is the largest.']
];
const IKON = ['elephant','mouse','giraffe','rabbit','cheetah','turtle','pencil','mouse','elephant','bag'];
const EJAAN = [
  ['Umumnya tambah -est', ['tall', 'tall + est', 'tallest']],
  ['Berakhiran e: tambah -st', ['large', 'large + st', 'largest']],
  ['Konsonan-vokal-konsonan: gandakan huruf akhir', ['big', 'bigg + est', 'biggest']],
  ['Juga berlaku untuk hot', ['hot', 'hott + est', 'hottest']],
  ['Konsonan + y: y menjadi i', ['heavy', 'heavi + est', 'heaviest']],
  ['Pengayaan: bentuk khusus', ['good', 'the best']],
  ['Pengayaan: bentuk khusus', ['bad', 'the worst']]
];
const SOAL_AWAL = [
  'Amati gambar. Hewan manakah yang menurutmu paling besar?',
  'Mengapa kamu memilih hewan tersebut?',
  'Menurutmu, apa perbedaan kata "tall" dan "the tallest"?',
  'Ada tiga pensil berbeda panjang. Bagaimana menjelaskan pensil yang paling panjang?',
  'Menurutmu, bagaimana mengatakan "yang paling cepat" dalam bahasa Inggris?'
];

const AWAL2 = ['Amati jerapah, gajah, dan rusa. Hewan mana yang paling tinggi?', 'Apa perbedaan ukuran gajah dan semut?', 'Mengapa hewan paling besar belum tentu paling cepat?', 'Bola basket, bola tenis, kelereng: mana yang paling kecil? Mengapa?', 'Bagaimana kamu menjelaskan pengamatanmu dalam bahasa Inggris?'];

const AWAL3 = ['Hewan apa yang ingin kamu tampilkan pada poster?', 'Sifat apa yang akan kamu bandingkan?', 'Mengapa gambar pada poster harus sesuai dengan kalimat?', 'Buat satu kalimat menggunakan "the biggest".', 'Bagaimana membuktikan suatu hewan paling tinggi dalam kelompok gambar?'];

function awal(p = 1) {
  const soal = p === 3 ? AWAL3 : p === 2 ? AWAL2 : SOAL_AWAL;
  app.innerHTML = `<section class="card"><h2>Before We Learn – Pengetahuan Awal</h2>
  <div class="foto">${foto('elephant', 'Elephant (gajah)')}${foto('deer', 'Deer (rusa)')}${p === 2 ? foto('giraffe', 'Giraffe (jerapah)') : foto('rabbit', 'Rabbit (kelinci)')}</div>
  ${soal.map((q, i) => `<label for="j${i}">${i + 1}. ${q}</label>${i || p === 3 ? `<textarea id="j${i}" maxlength="300"></textarea>`
    : `<select id="j0"><option value="">Pilih</option><option value="rusa">Deer</option><option value="gajah">Elephant</option>${p === 2 ? '<option value="jerapah">Giraffe</option>' : '<option value="kelinci">Rabbit</option>'}</select>`}`).join('')}
  <button class="btn" id="kirim">Kirim Jawaban</button><p id="pesan" role="alert"></p></section>`;
  $('kirim').onclick = e => {
    const jawaban = soal.map((_, i) => $('j' + i).value.trim());
    if (jawaban.some(x => !x)) return pesan('Jawab semua pertanyaan dulu.');
    kirim(e.target, async () => {
      const h = await api('diagnostic', { token: token(), p, jawaban });
      app.innerHTML = `<section class="card"><h2>Nilai awal sementara: ${h.nilai}</h2><p>Ini untuk mengetahui kemampuan awalmu, bukan nilai akhir. Guru akan memeriksa jawaban terbukamu.</p>
      <ol>${h.detail.map(d => `<li>${d.skor}/4 – ${esc(d.saran)}</li>`).join('')}</ol><button class="btn" id="ke">Mulai Materi</button></section>`;
      $('ke').onclick = [materi, materi2, proyek][p - 1];
    });
  };
}

function materi() {
  const benar = new Set();
  app.innerHTML = `<button class="btn alt" id="kembali">Kembali ke Beranda</button>
  <section class="card"><h2>Superlative Adjectives – The Biggest, The Tallest, The Fastest</h2><p>2 JP. Tujuan: memahami fungsi superlative adjectives, pola the + adjective-est, mengubah kata sifat, dan membuat kalimat.</p>
  <h3>A. What Are Superlative Adjectives?</h3><p>Kata sifat untuk menyatakan yang <b>paling</b> dalam suatu kelompok (tiga atau lebih).</p>
  <p>The elephant is the biggest animal in the picture.<br>The giraffe is the tallest animal in the picture.<br>The cheetah is the fastest animal in the picture.<br>The mouse is the smallest animal in the picture.</p>
  <div class="foto">${foto('elephant','The biggest')}${foto('giraffe','The tallest')}${foto('cheetah','The fastest')}${foto('mouse','The smallest')}</div><h3>B. Pola Dasar</h3><p class="pola"><span>Subject</span><span>is</span><span>the</span><span>adjective-est</span></p><p class="pola"><span>The giraffe</span><span>is</span><span>the</span><span>tallest</span></p></section>
  <section class="card"><h3>C. Vocabulary</h3><p>Klik kartu untuk melihat perubahannya dan mendengar contoh.</p>
  <div class="kata">${KATA.map((k, i) => `<button data-k="${i}"><img src="assets/images/${IKON[i]}.svg" alt="${IKON[i]}">${gbr(k[3], k[4])}<b>${k[0]}</b></button>`).join('')}</div></section>
  <section class="card"><h3>D. Spelling Rules</h3><p>Tidak semua kata sifat memakai -est (contoh: the most beautiful). Klik untuk melihat perubahan bertahap.</p>
  ${EJAAN.map((e, i) => `<p>${e[0]}: <button class="chip" data-e="${i}">${e[1][0]}</button></p>`).join('')}</section>
  <section class="card"><h3>E1. Pasangkan</h3><p>Seret kata ke bentuknya, atau ketuk kata lalu ketuk tujuannya.</p>
  <div>${['fast', 'big', 'large'].map(w => `<button class="chip" draggable="true" data-w="${w}">${w}</button>`).join('')}</div>
  <div>${[['big', 'the biggest'], ['large', 'the largest'], ['fast', 'the fastest']].map(x => `<button class="chip target" data-t="${x[0]}">${x[1]}</button>`).join('')}</div><p id="f1" role="status"></p></section>
  <section class="card"><h3>E2. Susun Kalimat</h3><div>${['tallest', 'is', 'The', 'the', 'giraffe'].map(w => `<button class="chip" data-s="${w}">${w}</button>`).join('')}</div>
  <p id="susun" class="kode2"></p><button class="chip" id="cek">Periksa</button><button class="chip" id="ulang">Coba Lagi</button><p id="f2" role="status"></p></section>
  <section class="card"><h3>E3. Pilih Gambar</h3><p>"This is the smallest." Gambar mana yang kotak kuningnya sesuai?</p>
  ${[0, 1, 2].map(i => `<button class="chip" data-g="${i}">${gbr(B, i)}</button>`).join('')}<p id="f3" role="status"></p>
  <button class="btn" id="selesai" disabled>Selesaikan ketiga latihan dulu</button><p id="pesan" role="alert"></p></section>`;

  const semua = s => app.querySelectorAll(s);
  const nilai = (n, ok, id) => {
    $(id).textContent = ok ? 'Benar, hebat!' : 'Belum tepat, coba lagi.';
    if (ok) benar.add(n);
    if (benar.size === 3) { $('selesai').disabled = false; $('selesai').textContent = 'Materi Selesai'; }
  };
  $('kembali').onclick = beranda;
  semua('[data-k]').forEach(b => b.onclick = () => {
    const k = KATA[b.dataset.k];
    b.querySelector('b').textContent = `${k[0]} → the ${k[1]} (${k[2]}). ${k[5]}`;
    bicara(`${k[0]}, the ${k[1]}. ${k[5]}`);
  });
  const langkah = {};
  semua('[data-e]').forEach(b => b.onclick = () => {
    const i = b.dataset.e, t = EJAAN[i][1];
    langkah[i] = ((langkah[i] || 0) + 1) % t.length;
    b.textContent = t[langkah[i]];
  });
  let dipilih = '', pas = new Set();
  semua('[data-w]').forEach(b => { b.onclick = () => { dipilih = b.dataset.w; }; b.ondragstart = e => { dipilih = b.dataset.w; e.dataTransfer.setData('text', dipilih); }; });
  semua('[data-t]').forEach(t => {
    const taruh = () => {
      const ok = dipilih === t.dataset.t;
      if (ok) { pas.add(dipilih); t.disabled = true; }
      nilai(1, pas.size === 3, 'f1');
      if (ok && pas.size < 3) $('f1').textContent = 'Tepat, lanjutkan.';
    };
    t.onclick = taruh; t.ondragover = e => e.preventDefault(); t.ondrop = e => { e.preventDefault(); taruh(); };
  });
  const kalimat = [];
  semua('[data-s]').forEach(b => b.onclick = () => { kalimat.push(b.dataset.s); b.disabled = true; $('susun').textContent = kalimat.join(' '); });
  $('cek').onclick = () => nilai(2, kalimat.join(' ') === 'The giraffe is the tallest', 'f2');
  $('ulang').onclick = () => { kalimat.length = 0; $('susun').textContent = $('f2').textContent = ''; semua('[data-s]').forEach(b => b.disabled = false); };
  semua('[data-g]').forEach(b => b.onclick = () => nilai(3, b.dataset.g === '2', 'f3'));
  $('selesai').onclick = e => kirim(e.target, async () => { await api('materiSelesai', { token: token(), p: 1 }); await beranda(); });
}
