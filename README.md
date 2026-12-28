# Dashboard Ta'aruf Bahagia — Versi Uji: Backend Apps Script + Frontend GitHub Pages

Versi uji ini memisahkan website jadi dua bagian:

- **Backend** tetap Google Apps Script + spreadsheet yang sama (`Kode-api.gs`).
- **Frontend** (`index.html`) di-hosting di GitHub Pages.

Website lama yang sekarang jalan **tidak terganggu**: `doGet()` di backend tidak diubah, jadi halaman lama dari Apps Script tetap bisa dibuka seperti biasa. Jangan pakai versi uji ini untuk acara sebelum semua tes di bawah lolos.

Isi folder ini:

| File | Kegunaan |
|---|---|
| `Kode-api.gs` | Backend: kode lama + pintu API `doPost` di bagian paling bawah |
| `index.html` | Frontend untuk GitHub Pages (sudah ada shim pengganti `google.script.run`) |
| `README.md` | Panduan ini |

---

## Langkah 1 — Pasang backend (Apps Script)

1. Buka proyek Apps Script dashboard. **Saran aman: buat salinan proyek dulu** (File → Buat salinan) untuk uji, jangan langsung menimpa proyek yang dipakai acara.
2. Di proyek salinan, buka `Kode.gs`, hapus isinya (Ctrl+A), tempel seluruh isi `Kode-api.gs`, simpan (Ctrl+S).
3. Pastikan file `Index.html` di proyek itu tetap ada (untuk halaman lama lewat `doGet`).
4. Deploy sebagai Web App: **Deploy → New deployment → Web app**.
   - **Execute as:** Me (pemilik spreadsheet)
   - **Who has access:** Anyone
5. Salin **URL Web App** yang berakhiran `/exec`. URL inilah yang diisi ke frontend.
6. Setiap mengubah backend, deploy lagi versi baru (Deploy → Manage deployments → Edit → Version: New version), URL `/exec` tetap sama.

## Langkah 2 — Pasang frontend (GitHub Pages)

1. Buat repo baru di GitHub, misalnya `dashboard-taaruf` (boleh public — lihat catatan keamanan di bawah).
2. Upload file `index.html` dari folder ini ke repo tersebut (tombol **Add file → Upload files**).
3. Buka file `index.html` di repo, klik ikon pensil untuk edit. Di bagian atas ada baris:

   ```js
   const API_URL = 'GANTI_DENGAN_URL_WEB_APP_APPS_SCRIPT';
   ```

   Ganti dengan URL Web App dari Langkah 1, contoh:

   ```js
   const API_URL = 'https://script.google.com/macros/s/AKfyc.../exec';
   ```

   Lalu **Commit changes**.
4. Aktifkan GitHub Pages: **Settings → Pages → Branch: main → /(root) → Save**.
5. Tunggu ±1 menit, website uji bisa dibuka di `https://<nama-github>.github.io/dashboard-taaruf/`.

## Langkah 3 — Cara tes

Tes berurutan, jangan lompat:

1. **Dashboard peserta** — buka alamat GitHub Pages, statistik dan panel Sudah Absen harus tampil.
2. **Login admin** — masuk dengan akun admin seperti biasa; tabel peserta, filter, dan tab Absensi & Pasangan harus muncul.
3. **Absen mandiri** — pilih sesi, cari nama peserta, klik Konfirmasi; cek catatan masuk ke sheet `Absensi_Peserta` dan tombol Kartu bisa dibuka/dicetak.
4. **Tambah peserta + upload foto** — daftar peserta uji dengan foto; cek data dan foto tampil di biodata. Hapus peserta uji setelahnya.
5. **Pasangan** — pasangkan dua peserta uji (termasuk satu input manual), cek tabel dan unduhan PDF/JPG/Excel, lalu hapus pasangan ujinya.
6. **Unduhan** — recap absen PDF/JPG dan biodata PDF tetap terbentuk.

Kalau muncul pesan "API_URL belum diisi" berarti Langkah 2.3 belum dilakukan. Kalau muncul "Respons server bukan JSON", biasanya deploy Web App belum "Anyone" atau URL yang diisi bukan URL `/exec`.

---

## Catatan keamanan (penting, baca dulu)

- **URL API bersifat publik.** Siapa pun yang membuka frontend bisa melihat alamat API-nya. Itu normal untuk pola ini, tapi artinya keamanan bertumpu pada backend.
- **Token admin adalah kunci utama.** Fungsi admin (lihat data lengkap, edit/hapus peserta, absen manual, pasangan, dll.) tetap wajib token admin yang hanya didapat setelah login, sama seperti website lama. Jaga password admin baik-baik dan jangan bagikan.
- **Jangan pernah commit password, token, atau kredensial apa pun ke GitHub.** Repo frontend hanya berisi `index.html` dan URL API — tidak ada rahasia di dalamnya, jadi repo public pun aman selama password admin tidak ikut ter-upload.
- API hanya membuka 21 fungsi yang memang dipanggil frontend. Fungsi internal seperti `beriKodeUnikSemua`, `ubahGambarJadiLink`, dan setup kredensial **tidak** bisa dipanggil lewat API.
- Fungsi publik yang memang sudah publik di website lama (daftar peserta baru, absen mandiri, cek nama, kartu absen) tetap publik di versi ini — perilaku sama seperti sekarang, tidak lebih terbuka.

## Keterbatasan yang perlu diketahui

- **Kecepatan:** setiap panggilan frontend → Apps Script melewati redirect khas Google, jadi terasa sedikit lebih lambat dari website lama. Dashboard yang memuat banyak data adalah yang paling terasa.
- **Upload foto besar:** foto dikirim sebagai base64 di dalam JSON. Foto beberapa MB masih bisa, tapi makin besar makin lambat dan berisiko gagal di koneksi lemah. Kompres foto sebelum upload bila perlu.
- **Dua tempat deploy:** ubah tampilan → commit ke GitHub; ubah backend → deploy ulang Apps Script. Keduanya harus cocok versinya (mis. fitur baru yang butuh fungsi backend baru harus deploy backend dulu).
- **GitHub Pages gratis** hanya untuk repo public (repo private butuh paket berbayar untuk Pages). Karena frontend tidak berisi rahasia, repo public tidak masalah.

## Kalau tes gagal / mau kembali

Tidak perlu kembali ke mana-mana: website lama dari Apps Script tetap jalan selama ini karena tidak diubah. Versi uji cukup ditinggalkan, atau perbaiki lalu tes lagi. Baru setelah semua tes lolos dan bos yakin, alamat GitHub Pages boleh dibagikan sebagai alamat utama.
