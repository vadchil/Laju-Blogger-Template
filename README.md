# Laju Blogger Template

Laju mengubah postingan Blogger menjadi katalog toko online. Tulis harga, warna, dan ukuran di postingan. Pembeli bisa menyimpan produk favorit, memilih ukuran, dan menyiapkan pesanan lewat WhatsApp. Tema ini dikembangkan dari Contempo 1.3.3.

**[Coba katalog](https://vadchil.github.io/Laju-Blogger-Template/)** · [Buat postingan produk](https://vadchil.github.io/Laju-Blogger-Template/produk.html) · [Lihat di Blogger](https://satriamahirseo.blogspot.com/) · [Buka tema XML](Laju-Posts.xml)

[![Katalog Laju di desktop dengan produk unggulan Aero Shift dan empat model sepatu](docs/images/katalog.png)](https://vadchil.github.io/Laju-Blogger-Template/)

| Katalog di ponsel | Pilihan ukuran | Keranjang dan subtotal |
| --- | --- | --- |
| ![Koleksi Lifestyle di layar ponsel](docs/images/ponsel.png) | ![Teras Low dengan ukuran EU 40 terpilih](docs/images/produk.png) | ![Ringkasan dua produk dan draf pesan](docs/images/keranjang.png) |

**Coba alur belanja** dengan membuka [Teras Low](https://vadchil.github.io/Laju-Blogger-Template/?post=1), memilih ukuran EU 40, lalu menekan **Masukkan Keranjang**. Demo GitHub Pages menampilkan draf pesanan tanpa mengirim pesan ke penjual.

Untuk memasang tema, buka [Laju-Posts.xml](Laju-Posts.xml), klik **Download raw file**, lalu ikuti [panduan pemasangan](#cara-pasang-template-di-blogger). Untuk mencoba katalog tanpa internet, simpan [demo mandiri](docs/index.html) sebagai berkas HTML.

## Fitur Utama

- Mengubah setiap postingan Blogger menjadi kartu produk katalog secara otomatis, termasuk kalkulasi persentase diskon saat harga lama diisi.
- Keranjang belanja dan daftar favorit tersimpan lokal di `localStorage` browser pada domain yang sama.
- Checkout via WhatsApp menyusun draf pesan berisi nama produk, warna, ukuran, jumlah, tautan postingan, dan subtotal otomatis.
- Pencarian produk terhubung langsung ke fitur pencarian bawaan Blogger (`/search?q=`), ditambah filter kategori, ukuran EU, produk promo, dan urutan harga pada halaman aktif.
- Navigasi utama terhubung langsung ke gadget Halaman (PageList) Blogger dengan satu navbar konsisten di seluruh halaman.
- Pengaturan nama toko, judul katalog, dan nomor WhatsApp dilakukan dari menu Tata Letak Blogger tanpa perlu mengedit kode XML.
- Layout responsif yang diuji dari lebar layar 320px hingga 1440px, mendukung navigasi keyboard, dan memenuhi standar kontras warna WCAG AA.
- Tidak bergantung pada CDN eksternal; font Inter sudah disematkan langsung di dalam berkas tema.

## Cara Pasang Template di Blogger

1. Cadangkan tema blog yang sedang aktif dan simpan isi gadget lama yang masih dibutuhkan. Sebaiknya uji coba terlebih dahulu di blog percobaan.
2. Buka **Tema > menu di bagian Tema saya > Edit HTML**, ganti seluruh kode dengan isi berkas [`Laju-Posts.xml`](Laju-Posts.xml), lalu simpan.
3. Buka **Tata Letak > Laju - Pengaturan toko**, lalu isi gadget **Nama toko**, **Judul katalog**, dan **Nomor WhatsApp**. Simpan setiap perubahan.
4. Buat produk di menu **Postingan** dan halaman informasi (seperti Tentang Toko, Panduan Ukuran, atau Cara Pesan) di menu **Halaman**, lalu publikasikan keduanya.
5. Buka **Tata Letak > Laju - Menu Halaman > Halaman**, pilih halaman yang ingin tampil di navbar, atur urutannya, lalu simpan.
6. Buka beranda blog dan uji klik produk, pencarian, favorit, serta tombol checkout WhatsApp. Periksa nomor tujuan dan isi draf pesan sebelum mengirim.

**Catatan migrasi dari tema lama:** produk yang sebelumnya disimpan di gadget HTML tidak otomatis berpindah menjadi postingan. Salin data produk ke postingan Blogger sebelum mengganti tema. Postingan lama yang sudah memakai kelas `.laju-product` tetap terbaca. Header bawaan Contempo, atribusi Blogger, dan sidebar lama disembunyikan, sementara slot gadget banner dan area di bawah katalog tetap tersedia di Tata Letak.

## Format Postingan Produk

Judul postingan menjadi nama produk. Unggah foto produk melalui editor Blogger (disarankan rasio horizontal 3:2 berlatar putih atau transparan). Di mode editor biasa, tulis detail produk satu baris per atribut:

```text
Harga: 499000
Harga lama: 599000
Ukuran: 38, 39, 40, 40.5, 41, 42
Kategori: Running
Warna: Merah
Sepatu ringan dengan bantalan untuk latihan harian.
```

Ketentuan pembacaan data produk:

- `Harga` (dalam rupiah) dan `Ukuran` wajib diisi agar produk bisa dimasukkan ke keranjang. Harga bisa ditulis tanpa pemisah (`499000`) atau dengan format `Rp499.000`. Gunakan tanda titik untuk ukuran setengah (`40.5`).
- `Harga lama`, `Kategori`, `Warna`, dan deskripsi bersifat opsional. Jika kategori kosong, tema mengambil label postingan pertama selain `Produk`. Tulis `Lencana: Baru` jika ingin menampilkan label pada produk tanpa diskon.
- Letakkan foto dan detail utama sebelum pemisah postingan. Sebagai alternatif, gunakan [generator postingan produk](https://vadchil.github.io/Laju-Blogger-Template/produk.html) untuk menghasilkan blok HTML `.laju-product` lalu tempel di mode tampilan HTML editor Blogger.
- Semua postingan yang tampil di Blogger diperlakukan sebagai item katalog. Gunakan menu **Halaman** untuk konten non-produk seperti profil toko atau panduan ukuran.
- Produk pertama pada daftar postingan tampil otomatis sebagai slide pembuka di bagian unggulan beranda. Blog yang belum memiliki postingan tidak diisi produk fiktif.

## Pencarian, Favorit, dan Checkout WhatsApp

Kolom pencarian mengirim permintaan `GET` dengan parameter `q` ke URL pencarian Blogger. Pada layar ponsel, panel pencarian menampilkan saran cepat dari produk yang sedang dimuat, sedangkan penekanan Enter atau ikon cari membuka hasil lengkap dari indeks Blogger.

Isi kolom **Konten** pada gadget **Laju - Nomor WhatsApp** dengan nomor bisnis aktif dalam format kode negara tanpa tanda nol di awal (misalnya `6281234567890`). Nomor tersebut tampil pada markup publik halaman agar tombol **Checkout via WhatsApp** dapat membentuk tautan `https://wa.me/`.

### Batasan Teknis

- Tema ini tidak mengelola stok, ongkos kirim, atau pembayaran otomatis; pembeli tetap menekan Kirim di WhatsApp dan penjual mengonfirmasi stok serta ongkir secara manual.
- Favorit dan keranjang tersimpan di `localStorage` browser, sehingga dapat terhapus saat pengguna membersihkan data situs, memakai mode privat, atau berpindah domain.

## Panduan Developer & Struktur Proyek

Repositori ini dirancang modular agar mudah dimodifikasi dan dibangun ulang menjadi satu berkas XML Blogger tanpa perkakas Node.js atau bundler eksternal. Proses build hanya memakai pustaka standar Python 3.9+.

```text
.
├── src/
│   ├── head.xml          # Basis skin Contempo 1.3.3 dan variabel warna (laju.accent)
│   ├── body.xml          # Kerangka utama dan deteksi tipe halaman Blogger
│   ├── layout.html       # Struktur header, hero slider, grid koleksi, footer, dan modal
│   ├── blog.xml          # Integrasi widget Blog1 dan pagination
│   ├── pages.xml         # Integrasi widget PageList1 untuk navbar
│   ├── search.xml        # Formulir pencarian Blogger
│   ├── settings.xml      # Gadget pengaturan toko (nama, WhatsApp, judul katalog)
│   ├── store.css         # Stylesheet utama katalog dan modal
│   ├── integration.css   # Penyesuaian integrasi widget Blogger dan container queries
│   ├── layout.css        # Tampilan khusus mode Tata Letak Blogger
│   ├── read.js           # Parser postingan Blogger dan pengaturan toko
│   ├── store.js          # Logika slider, filter, favorit, keranjang, dan WhatsApp
│   ├── finish.js         # Hidrasi akhir dan fallback gambar
│   └── preview.js        # Simulator routing khusus demo offline/GitHub Pages
├── assets/
│   ├── examples.json     # Data contoh khusus demo statis (tidak masuk ke Laju-Posts.xml)
│   ├── sepatu.webp       # Sprite foto demo statis
│   ├── inter-latin-wght-normal.woff2
│   └── OFL.txt
├── docs/
│   ├── index.html        # Hasil build demo offline untuk GitHub Pages
│   └── produk.html       # Pembuat kode HTML postingan produk
├── tests/
│   └── test_shop.py      # Pengujian otomatis XML dan antarmuka dengan Playwright
├── .github/workflows/
│   └── ci.yml            # GitHub Actions untuk build dan tes otomatis
├── build.py              # Membangun Laju-Posts.xml dari direktori src/
├── preview.py            # Membangun docs/index.html dari Laju-Posts.xml + assets/
├── requirements-dev.txt  # Dependensi pengujian (Playwright)
└── Laju-Posts.xml        # Berkas tema Blogger hasil build siap unggah
```

### Build dan Pengujian Lokal

Prasyarat: Python 3.9 atau lebih baru.

```bash
# 1. Bangun ulang tema XML dari folder src/
python build.py

# 2. Bangun ulang demo offline di docs/index.html
python preview.py

# 3. Instal dependensi tes dan jalankan pengujian antarmuka (Playwright + Chromium)
pip install -r requirements-dev.txt
python -m playwright install chromium
python tests/test_shop.py
```

Skrip `build.py` men-scope selektor `src/store.css` ke dalam `#lajuStore`, menyematkan font `Inter`, memvalidasi keunikan ID setiap widget dan section Blogger, lalu menulis `Laju-Posts.xml` dengan line ending LF yang konsisten lintas sistem operasi.

Untuk mengubah warna aksen tanpa menyentuh kode, buka **Tema > Sesuaikan > Lanjutan > Laju** di dasbor Blogger dan ubah variabel `laju.accent`. Untuk perubahan desain lebih dalam, edit berkas di `src/` lalu jalankan `python build.py` dan `python preview.py` sebelum commit.

Pengujian di `tests/test_shop.py` memverifikasi struktur XML Blogger, alur belanja end-to-end di Chromium (produk, halaman, pencarian, permalink, ukuran, subtotal, persistensi browser, tautan WhatsApp yang dicegat secara lokal, blog kosong, serta responsivitas di lebar 320px hingga 1440px). Tetap lakukan uji akhir di dasbor Blogger sebelum rilis produksi.

## Pemeriksaan Cepat (Troubleshooting)

| Gejala | Yang perlu dicek |
| --- | --- |
| Hanya menu Beranda yang muncul | Publikasikan halaman di menu Halaman, lalu centang dan simpan di gadget Halaman pada Tata Letak. |
| Beranda tidak menampilkan produk | Publikasikan minimal satu postingan di menu Postingan. Menambah Halaman atau gadget HTML tidak mengisi katalog. |
| Produk tampil tanpa tombol beli | Pastikan baris `Harga` dan `Ukuran` sudah diisi dengan format yang benar pada isi postingan. |
| Hanya kotak ringkasan pesanan yang muncul | Isi nomor WhatsApp aktif di gadget **Laju - Nomor WhatsApp** lalu muat ulang blog. |
| Produk baru belum muncul di hasil pencarian | Pastikan postingan berstatus terpublikasi dan dapat diakses lewat URL langsung; indeks pencarian mengikuti Blogger. |

## Lisensi dan Kredit

- Kode tambahan Laju dirilis di bawah [Lisensi MIT](LICENSE).
- Komponen dasar Contempo mengikuti ketentuan lisensi pemiliknya.
- Font Inter dirilis di bawah [SIL OFL 1.1](assets/OFL.txt).
- Foto contoh di `assets/sepatu.webp` adalah aset sintetis khusus demo statis.
- Inspirasi pola katalog belanja berasal dari [MateShoes](https://mateshoes.risingbamboo.com/).
- Referensi resmi Blogger: [Halaman Blogger](https://support.google.com/blogger/answer/165955?hl=id), [Editor Tema](https://support.google.com/blogger/answer/176245?hl=id), dan [Tag Data Tema](https://support.google.com/blogger/answer/47270?hl=en).
