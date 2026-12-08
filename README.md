# E-Rapor SMK Mandiri

Aplikasi E-Rapor SMK Mandiri untuk SMK Mandiri Bandar Agung.

## Integrasi saat ini
- Login menggunakan Firebase Authentication (Email/Password).
- Profil guru dibaca dari dokumen `Users/{uid}`.
- Akses diberikan hanya jika `role: "guru"` dan `status: "active"`.
- Tampilan responsif untuk desktop dan perangkat seluler.

## Struktur profil guru
Dokumen `Users/{uid}` minimal harus memiliki field:
```json
{
  "role": "guru",
  "status": "active",
  "nama": "Nama Guru"
}
```

## Konfigurasi Firebase
Konfigurasi Firebase Web berada di `app.js`. Konfigurasi web boleh digunakan di sisi klien; keamanan data wajib ditegakkan melalui Firestore Security Rules.

## Menjalankan
Aktifkan GitHub Pages dari Settings > Pages, pilih Deploy from a branch, branch `main`, folder `/ (root)`.

Tambahkan domain `smksmandiri53-hash.github.io` ke Firebase Authentication > Settings > Authorized domains.

## Tahap berikutnya
Setelah login guru diuji, lanjutkan modul data siswa, kelas, mata pelajaran, input nilai, rekap, dan cetak rapor sesuai format sekolah.