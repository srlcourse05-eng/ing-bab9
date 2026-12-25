const HEWAN = [['elephant','gajah','the biggest land animal'],['giraffe','jerapah','the tallest animal'],['deer','rusa','a fast runner'],['cheetah','citah','the fastest land animal'],['rabbit','kelinci','small with long ears'],['mouse','tikus','very small'],['turtle','kura-kura','very slow'],['horse','kuda','strong and fast'],['crocodile','buaya','a long body'],['ant','semut','tiny but strong']];
const GRUP = [ /* nilai batang = perbandingan perkiraan */
  ['Ukuran', [['Elephant',100],['Deer',35],['Rabbit',10]], 0, 'The elephant is the biggest. The rabbit is the smallest.'],
  ['Tinggi', [['Giraffe',100],['Horse',45],['Rabbit',8]], 0, 'The giraffe is the tallest. The rabbit is the shortest.'],
  ['Kecepatan', [['Cheetah',100],['Horse',65],['Turtle',3]], 0, 'The cheetah is the fastest. The turtle is the slowest.'],
  ['Ukuran', [['Elephant',100],['Rabbit',10],['Mouse',3]], 2, 'The mouse is the smallest. The elephant is the biggest.']
];
const BENDA = [['Pencils','The red pencil is the longest.',['Red','Blue','Green'],0],['Rulers','The yellow ruler is the longest.',['Yellow','Red','Blue'],0],['Books','The math book is the biggest.',['Math','Story','Note'],0],['Bags','The green bag is the biggest.',['Green','Red','Black'],0],['Balls','The blue ball is the smallest.',['Red','Yellow','Blue'],2],['Bottles','The white bottle is the shortest.',['Green','Blue','White'],2],['Trees','The mango tree is the tallest.',['Mango','Guava','Chili'],0],['Chairs','The baby chair is the smallest.',['Teacher','Student','Baby'],2]];
const BACAAN = 'Rina visits a safari park with her family. She sees an elephant, a giraffe, and a deer. The elephant is the biggest of the three animals. The giraffe is the tallest. Rina also sees a cheetah. It is the fastest animal in the park.';
const LATIHAN = [
  ['Which animal is the biggest of the three? (satu kata)','elephant'],
  ['Which animal is the tallest? (satu kata)','giraffe'],
  ['What is the fastest animal in the park? (satu kata)','cheetah'],
  ['Lengkapi: The ant is the ___. (small)','smallest'],
  ['Susun: tallest / is / tree / the / The','the tree is the tallest'],
  ['Pilih: The turtle is the (fastest / slowest).','slowest'],
  ['Koreksi: The elephant is the bigest.','the elephant is the biggest'],
  ['Hewan: cheetah, sifat: fast. Tulis kalimat lengkap.','the cheetah is the fastest']
];

function materi2() {
  app.innerHTML = `<button class="btn alt" id="kembali">Kembali ke Beranda</button>
  <section class="card"><h2>Animals and Things – The Biggest, Tallest, Fastest, Smallest</h2><p>2 JP. Tujuan: mengenali sifat paling, membaca informasi visual, dan menulis kalimat.</p>
  <h3>A. Animal Comparison</h3><div class="kata">${HEWAN.map((h, i) => `<div class="card">${foto(h[0], `${h[0]} (${h[1]})`)}<button class="chip" data-h="${i}">Explore</button><p></p></div>`).join('')}</div></section>
  <section class="card"><h3>B. Compare the Animals</h3><p>Panjang batang hanya perkiraan. Ukuran dan kecepatan hewan dapat bervariasi.</p>
  <div class="petak">${GRUP.map((g, i) => `<div><h4>${g[0]}</h4><div class="banding">${g[1].map(x => `<img src="assets/images/${x[0].toLowerCase()}.svg" alt="${x[0]}" style="width:${25 + x[1] * .5}%">`).join('')}</div><div id="g${i}">${grafik(g[1])}</div><button class="chip" data-g="${i}">Show Comparison</button><p id="t${i}"></p></div>`).join('')}</div></section>
  <section class="card"><h3>C. Things Comparison</h3><div class="petak">${BENDA.map(b => `<div><h4>${b[0]}</h4><img class="benda" src="assets/images/${b[0].toLowerCase().replace(/s$/, '')}.svg" alt="${b[0]}">${grafik(b[2].map((n, i) => [n, i === b[3] ? (/smallest|shortest/.test(b[1]) ? 20 : 95) : (/smallest|shortest/.test(b[1]) ? 70 : 50)]), b[3])}<p>${b[1]}</p></div>`).join('')}</div></section>
  <section class="card"><h3>D. Reading: A Visit to the Safari Park</h3><div class="foto">${foto('elephant','elephant')}${foto('giraffe','giraffe')}${foto('deer','deer')}${foto('cheetah','cheetah')}</div><p>${BACAAN}</p><button class="chip" id="dengar">Listen</button>
  <p><b>Kosakata:</b> visit = mengunjungi, sees = melihat, family = keluarga, of = dari.</p>
  <details><summary>Terjemahan</summary><p>Rina mengunjungi taman safari bersama keluarganya. Ia melihat gajah, jerapah, dan rusa. Gajah paling besar di antara ketiganya. Jerapah paling tinggi. Rina juga melihat citah, hewan tercepat di taman itu.</p></details></section>
  <section class="card"><h3>E. Reading and Writing Practice</h3>${LATIHAN.map((l, i) => `<label for="l${i}">${i + 1}. ${l[0]}</label><input id="l${i}" autocomplete="off">`).join('')}
  <button class="btn" id="periksa">Periksa dan Selesaikan</button><p id="pesan" role="alert"></p></section>`;
  $('kembali').onclick = beranda;
  $('dengar').onclick = () => bicara(BACAAN);
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const h = HEWAN[b.dataset.h];
    b.nextElementSibling.textContent = `${h[0]}: ${h[2]}`; bicara(`${h[0]}. ${h[2]}`);
  });
  app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const i = b.dataset.g, g = GRUP[i];
    $('g' + i).innerHTML = grafik(g[1], g[2]); $('t' + i).textContent = g[3]; bicara(g[3]);
  });
  $('periksa').onclick = e => {
    const salah = LATIHAN.map((l, i) => $('l' + i).value.toLowerCase().replace(/[^a-z ]/g, '').trim() === l[1] ? 0 : i + 1).filter(Boolean);
    if (salah.length) return pesan('Periksa lagi nomor ' + salah.join(', ') + '.');
    kirim(e.target, async () => { await api('materiSelesai', { token: token(), p: 2 }); await beranda(); });
  };
}
