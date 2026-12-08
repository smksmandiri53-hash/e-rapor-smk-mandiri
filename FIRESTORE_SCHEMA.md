# Rancangan struktur Firestore — E-Rapor SMK Mandiri

Project Firebase: `e-rapor-smk-mandiri`  
Lokasi database: `asia-southeast2`  
Profil pengguna: koleksi **`Users`** (huruf U besar).

Dokumen ini menjadi acuan skema data. Jangan membuat koleksi dengan ejaan berbeda karena nama koleksi Firestore peka huruf besar/kecil.

## 1. Profil dan hak akses

### `Users/{uid}`
ID dokumen harus sama persis dengan UID Firebase Authentication.

```json
{
  "nama": "Nama Guru",
  "email": "guru@sekolah.sch.id",
  "role": "guru",
  "status": "active",
  "kelasDiampu": ["X-TKJ-1"],
  "mapelDiampu": ["informatika"],
  "createdAt": "Firestore Timestamp",
  "updatedAt": "Firestore Timestamp"
}
```

Untuk admin, gunakan `role: "admin"` dan `status: "active"`. Hanya admin yang boleh mengelola profil, data induk, dan pengaturan sekolah. Guru hanya memperoleh data kelas/mapel yang tercantum pada profilnya.

## 2. Data induk sekolah

| Koleksi | ID dokumen | Isi utama |
|---|---|---|
| `schoolSettings` | `identitas` | nama yayasan, sekolah, NPSN, alamat, kontak, kepala sekolah, logo |
| `academicYears` | mis. `2026-2027` | tahun ajaran, semester, tanggal mulai/akhir, status aktif |
| `classes` | mis. `X-TKJ-1` | tingkat, program keahlian, nama rombel, waliKelasUid, tahunAjaranId |
| `subjects` | ID stabil, mis. `informatika` | kode, nama mapel, kelompok, urutan, aktif |
| `students` | ID dokumen stabil | NIS/NISN, nama, identitas, kelasId, status aktif |

Contoh `students/{studentId}`:

```json
{
  "nis": "1001",
  "nisn": "0000000000",
  "nama": "Nama Peserta Didik",
  "jenisKelamin": "L",
  "tempatLahir": "Lampung Timur",
  "tanggalLahir": "2009-01-01",
  "kelasId": "X-TKJ-1",
  "tahunAjaranId": "2026-2027",
  "status": "aktif"
}
```

Satu dokumen siswa dipertahankan lintas semester; perpindahan kelas dicatat melalui riwayat/penempatan, bukan membuat identitas siswa baru.

## 3. Perencanaan pembelajaran dan penilaian

| Koleksi | Field kunci |
|---|---|
| `learningObjectives` | `mapelId`, `kodeTP`, `deskripsi`, `semester`, `tahunAjaranId` |
| `learningMaterials` | `mapelId`, `namaMateri`, `urutan`, `semester`, `tahunAjaranId` |
| `assessments` | `kelasId`, `mapelId`, `jenis`, `judul`, `tanggal`, `bobot`, `semester`, `tahunAjaranId` |
| `grades` | `siswaId`, `kelasId`, `mapelId`, `assessmentId`, `nilai`, `catatan`, `updatedBy` |

Jenis asesmen sebaiknya memakai nilai konsisten, misalnya `formatif`, `sumatif`, dan `praktik`. Simpan nilai sebagai angka, bukan teks. Validasi rentang nilai dan rumus nilai akhir dilakukan di aplikasi dan diuji sebelum dipakai untuk rapor resmi.

## 4. Kehadiran, ekstrakurikuler, dan rapor

| Koleksi | Field kunci |
|---|---|
| `attendance` | `siswaId`, `kelasId`, `tanggal`, `status` (hadir/sakit/izin/alpa), `keterangan` |
| `extracurriculars` | `siswaId`, `kelasId`, `namaKegiatan`, `predikat`, `deskripsi`, `semester` |
| `reportCards` | `siswaId`, `kelasId`, `tahunAjaranId`, `semester`, `nilaiMapel`, `deskripsi`, `absensi`, `ekstrakurikuler`, `status`, `generatedAt` |

Rapor yang sudah disahkan sebaiknya menjadi snapshot semester agar perubahan nilai setelah penerbitan tidak mengubah rapor yang telah dibagikan. Gunakan status seperti `draft`, `final`, dan `published`.

## 5. Urutan pembuatan data

1. Pastikan dokumen `Users/{uid}` guru/admin sudah benar.
2. Buat `schoolSettings/identitas`.
3. Buat tahun ajaran dan semester aktif di `academicYears`.
4. Buat kelas/rombel dan tetapkan wali kelas.
5. Masukkan daftar mata pelajaran.
6. Masukkan data siswa dan penempatan kelas.
7. Tetapkan `kelasDiampu` dan `mapelDiampu` pada profil guru.
8. Masukkan TP, materi, asesmen, nilai, kehadiran, dan ekstrakurikuler.
9. Bangun dan uji snapshot rapor.

## 6. Indeks dan konsistensi

Query daftar siswa biasanya memakai `kelasId` + `status`; nilai memakai `kelasId` + `mapelId` + `assessmentId`; asesmen memakai `kelasId` + `mapelId` + `semester`. Bila Firestore meminta composite index, buat indeks dari tautan yang diberikan Firebase Console.

## 7. Catatan penting

- Skema ini adalah rancangan struktur, bukan data sekolah yang sudah dimasukkan.
- Jangan menaruh kata sandi, private key, atau service-account JSON di Firestore maupun repository.
- Jangan mengandalkan penyembunyian tombol di website sebagai keamanan; semua akses wajib dibatasi melalui Security Rules.
- Contoh Security Rules pada `firestore.rules` adalah draf awal. Periksa dan uji melalui Rules Playground/Emulator sebelum diterbitkan, terutama setelah field penugasan guru disiapkan.
- Jangan mengubah format rapor final atau menetapkan daftar mapel final sebelum disesuaikan dengan file Excel/format rapor resmi sekolah.
