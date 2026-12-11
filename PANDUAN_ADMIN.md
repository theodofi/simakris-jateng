# Dasbor Admin dan Google OAuth

Dasbor mengelola link capaian kinerja melalui Cloud Firestore. Link wilayah, termasuk Bimwin dan Bimkel, dibaca otomatis dari spreadsheet rekap. Login memakai Firebase Authentication dengan Google OAuth.

## Sinkronisasi spreadsheet rekap

Situs membaca [spreadsheet rekap](https://docs.google.com/spreadsheets/d/1i12ILwjDjmZuX2NfX8AVXj6y9RPhaiodT3prrU2UfBg), tab `Sheet1`, saat halaman dibuka dan setiap lima menit selama halaman terbuka. Nama kolom dan seluruh 35 nama kabupaten/kota harus tetap tersedia dan tidak duplikat. Kolom Gereja-Rohaniwan, Gereja Ramah Anak, Gereja Ramah Disabilitas, Objek Budaya, Sanggar Budaya, Guru PAK, Mapping Guru PAK - Sekolah, Bimwin, dan Bimkel menjadi sumber utama untuk menu wilayah terkait. Sel kosong menonaktifkan menu; link wilayah lama yang disimpan di Firestore tidak dihapus, tetapi tidak digunakan selama integrasi aktif. Link Bimkel pada capaian kinerja tetap dikelola terpisah melalui dasbor.

Spreadsheet rekap harus tetap dapat dibaca publik tanpa login; jangan simpan informasi rahasia di dalamnya. Izin membaca rekap tidak otomatis memberikan akses ke dokumen tujuan: atur izin setiap dokumen tujuan secara terpisah. Jika rekap tidak dapat dibaca atau formatnya tidak valid, situs menampilkan peringatan dan mempertahankan hasil terakhir selama halaman masih terbuka. Jika belum pernah berhasil dimuat pada halaman tersebut, link wilayah dinonaktifkan.

Apps Script `isiRekapLinkSimakris` yang sudah ada hanya memperbarui rekap saat dijalankan. Untuk memperbarui rekap dari folder secara otomatis, buat **time-driven trigger** untuk fungsi tersebut di menu **Triggers/Pemicu** Apps Script dan berikan izin yang diperlukan. Jadwal trigger menentukan kapan perubahan folder masuk ke rekap; situs kemudian mengambil perubahan pada pembaruan berikutnya. Script tersebut tidak menghapus URL lama saat file di folder hilang; kosongkan sel secara manual bila menu harus dinonaktifkan.

Apps Script sebelumnya hanya mengisi kolom C sampai I. Kolom Bimwin dan Bimkel perlu diisi sendiri atau ditambahkan ke konfigurasi folder Apps Script agar ikut diperbarui dari folder.

## 1. Buat proyek Firebase

1. Buka <https://console.firebase.google.com/> dan pilih **Add project**. Google Analytics tidak wajib.
2. Pada **Project settings > General**, tambahkan aplikasi **Web** (`</>`).
3. Simpan konfigurasi web yang ditampilkan. Tidak perlu mengaktifkan Firebase Hosting jika situs sudah memakai Netlify.

## 2. Aktifkan Google OAuth

1. Buka **Authentication > Get started > Sign-in method**.
2. Pilih **Google**, aktifkan, isi nama publik aplikasi dan email dukungan, lalu **Save**.
3. Pada **Authentication > Settings > Authorized domains**, tambahkan `localhost` untuk pengembangan dan hostname situs produksi, misalnya `nama-situs.netlify.app` atau domain sendiri. Jangan masukkan protokol atau path. Proyek baru mungkin belum menyertakan `localhost`.
4. Firebase membuat konfigurasi OAuth Google untuk proyek ini. Untuk memeriksanya, buka proyek yang sama di <https://console.cloud.google.com/>, lalu **Google Auth Platform > Clients** (atau **APIs & Services > Credentials**).
5. Klien OAuth Web Firebase menggunakan redirect URI `https://PROJECT_ID.firebaseapp.com/__/auth/handler`. Gunakan nilai `authDomain` dari konfigurasi Firebase apabila berbeda. Jika perlu melengkapi konfigurasi secara manual, daftarkan URI ini persis pada **Authorized redirect URIs** dan origin situs pada **Authorized JavaScript origins**.
6. Di **Google Auth Platform > Branding / Audience**, lengkapi informasi aplikasi bila diminta. Jika OAuth masih dalam mode **Testing**, tambahkan akun admin ke **Test users**. Kebijakan organisasi Workspace juga dapat membatasi login.

Tidak perlu memasukkan OAuth client secret, service account, atau private key ke aplikasi. Firebase menangani alur OAuth dan verifikasi token. Aplikasi hanya meminta login dasar, bukan akses Google Drive/Spreadsheet. Izin berbagi dokumen tetap diatur pada Google masing-masing.

## 3. Konfigurasi aplikasi

Salin `.env.example` menjadi `.env.local` di root proyek, lalu isi nilai dari **Project settings > General > Your apps > SDK setup and configuration**:

```dotenv
VITE_FIREBASE_API_KEY=nilai-apiKey
VITE_FIREBASE_AUTH_DOMAIN=PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=PROJECT_ID
VITE_FIREBASE_APP_ID=nilai-appId
```

Jalankan:

```powershell
npm.cmd install
npm.cmd run dev
```

Hentikan dan jalankan ulang Vite setiap kali mengubah environment. Konfigurasi web Firebase memang dikirim ke browser; ini bukan pemberian hak admin. Jangan menaruh rahasia pada variabel `VITE_*`.

Untuk Netlify, tambahkan keempat variabel tersebut di **Site configuration > Environment variables**, lalu build/deploy ulang. Perintah build: `npm run build`; direktori publish: `dist`. Gunakan npm dan `package-lock.json` untuk instalasi dependency aplikasi ini.

## 4. Buat Firestore dan pasang aturan akses

1. Buka **Firestore Database > Create database**, gunakan database **(default)** dan pilih lokasi yang sesuai.
2. Pilih **Production mode**, bukan aturan test yang membuka semua penulisan.
3. Pada tab **Rules**, ganti aturan dengan seluruh isi `firestore.rules`, lalu **Publish**. Pastikan tidak ada aturan lain yang mengizinkan semua penulisan; aturan yang lebih permisif dapat membatalkan perlindungan ini.
4. Alternatif jika Firebase CLI sudah tersedia:

   ```powershell
   firebase login
   firebase deploy --only firestore:rules --project PROJECT_ID
   ```

Koleksi `publicLinks` sengaja bisa dibaca pengunjung karena berisi tujuan link publik. Jangan menyimpan URL rahasia, token akses, atau dokumen privat di sini. Hanya akun Google terverifikasi yang UID-nya terdaftar sebagai admin aktif yang boleh membuat/memperbarui link. Pendaftaran admin, penghapusan link, dan penulisan koleksi lain ditolak dari aplikasi.

## 5. Daftarkan admin pertama

1. Buka situs, klik **Login Admin**, lalu **Login dengan Google**.
2. Login pertama belum memberikan akses mengubah link. Cari UID akun pada **Authentication > Users**.
3. Sebagai pemilik proyek, buka **Firestore Database > Data** melalui Firebase Console.
4. Buat koleksi `admins` dengan document ID **UID akun tersebut**, bukan alamat email.
5. Tambahkan field `enabled` bertipe **boolean** dengan nilai `true`.
6. Panel otomatis mendeteksi akses admin. Tambahkan dokumen UID lain dengan cara sama bila perlu.
7. Untuk mencabut akses, ubah `enabled` menjadi `false` atau hapus dokumen admin melalui console. Panel yang terhubung akan menutup editor dan aturan server menolak penulisan berikutnya.

Jangan menyediakan fitur yang memungkinkan pengguna mendaftarkan dirinya sendiri sebagai admin. Hak ini hanya dikelola pemilik proyek melalui console atau server tepercaya.

## 6. Mengelola link

1. Link wilayah hanya dapat diubah pada spreadsheet rekap; kosongkan sel untuk menonaktifkan menu.
2. Untuk capaian kinerja, masuk sebagai admin, pilih **Capaian Kinerja** dan periode yang diinginkan.
3. Isi URL lengkap `https://...`, klik **Simpan link**, dan tunggu konfirmasi dari server. Link boleh dikosongkan dan disimpan untuk menonaktifkan tombol publik.
4. Ulangi untuk menu lainnya. Klik **Kembali ke beranda** untuk melihat hasilnya. **Keluar** mengakhiri sesi login.

Perubahan yang belum disimpan tetap berada di form saat berpindah wilayah/periode selama dasbor terbuka, tetapi hilang jika dasbor ditutup atau halaman dimuat ulang. Jika beberapa admin mengedit menu yang sama, penyimpanan terakhir berlaku.

Untuk menu yang tidak berasal dari rekap, data lama tetap menjadi bawaan bila belum pernah disimpan. Link bertanda `sample-...` adalah contoh, bukan dokumen sungguhan. Menyimpan link kosong secara eksplisit menonaktifkan menu tersebut, bukan mengembalikannya ke bawaan.

## 7. Verifikasi sebelum produksi

```powershell
npm.cmd test
npm.cmd run build
```

Kemudian uji pada proyek Firebase Anda:

- Pengunjung tanpa login bisa membaca link, tetapi tidak bisa menulis ke Firestore.
- Akun Google yang tidak terdaftar tidak dapat mengakses editor atau menulis melalui SDK.
- Admin dapat menyimpan satu link, membuka situs pada browser/perangkat lain, dan melihat tujuan link baru setelah muat ulang.
- Kosongkan satu link dan pastikan tombolnya nonaktif, termasuk setelah muat ulang.
- Coba link wilayah, Bimwin/Bimkel, dan semua periode kinerja.
- Cabut `enabled` admin dan pastikan penulisan berikutnya ditolak.
- Putuskan koneksi; pastikan tidak ada konfirmasi sukses sebelum server menerima perubahan. Penulisan yang sudah dimulai dapat menunggu koneksi kembali.

Pengujian unit/build lokal tidak menggantikan pengujian OAuth sungguhan dan aturan Firestore pada proyek Anda.

## Pemecahan masalah

- **Panel login tidak muncul**: pastikan Firebase sudah dikonfigurasi; isi semua variabel, lalu restart atau build/deploy ulang.
- **auth/unauthorized-domain**: tambahkan hostname yang sedang digunakan ke Authorized domains.
- **auth/popup-blocked**: izinkan popup lalu klik login lagi.
- **auth/popup-closed-by-user**: popup ditutup sebelum login selesai; coba lagi.
- **redirect_uri_mismatch**: periksa redirect URI OAuth dan nilai authDomain.
- **permission-denied saat memuat link**: pastikan aturan `publicLinks` sudah dipublikasikan di proyek yang benar.
- **Akun belum diberi hak admin**: cocokkan document ID `admins/{UID}`, tipe boolean `enabled`, dan akun Google yang dipakai.
- **Gagal memuat / koneksi server belum terkonfirmasi**: periksa internet, database default, konfigurasi proyek, dan aturan Firestore. Situs menampilkan peringatan dan data terakhir/bawaan; penyimpanan dinonaktifkan sampai data server siap.
- **Gagal memperbarui rekap spreadsheet**: periksa akses publik, nama tab `Sheet1`, nama kolom dan wilayah, serta URL HTTPS pada rekap. Periksa pemicu Apps Script jika perubahan folder belum masuk ke rekap.

Pesan di situs bersifat umum dan tidak menampilkan kode kesalahan. Gunakan pemeriksaan di atas untuk mencari penyebabnya.

Referensi resmi:
- <https://firebase.google.com/docs/auth/web/google-signin>
- <https://firebase.google.com/docs/firestore/security/rules-conditions>
