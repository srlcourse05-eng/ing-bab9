# Pemasangan (Bagian 1)

## Backend
1. script.google.com > Proyek baru. Buat Code.gs, Database.gs, Security.gs, Student.gs; tempel isinya.
2. Pilih fungsi setupDatabase > Jalankan > izinkan akses. Link Google Sheets muncul di Log.
3. Deploy > Deployment baru > Aplikasi web. Jalankan sebagai: Saya. Akses: Siapa saja. Salin URL /exec.

## Frontend
4. Tempel URL /exec ke js/config.js.
5. Salin logo asli ke assets/logo.png dan gambar savana ke assets/images/savana.webp.
6. Ekstrak ZIP. Buka terminal di folder yang berisi index.html, lalu:

    git init
    git add .
    git commit -m "Upload pertama"
    git branch -M main
    git remote add origin https://github.com/USERNAME/english-digital-book.git
    git push -u origin main

7. GitHub > Settings > Pages > Deploy from a branch > main / (root).

## Uji
- Nama kosong ditolak; daftar menampilkan kode siswa.
- Sheet Students bertambah satu baris.
- Keluar, lalu masuk lagi dengan kode.
- Tampilan rapi di HP dan laptop.
