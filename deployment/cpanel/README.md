# Penempatan file untuk cPanel

Jalankan situs ini sebagai aplikasi **Node.js** dari cPanel. Jangan menaruh source code atau kredensial database di `public_html`.

Untuk membuat dua folder unggahan yang sudah dipisahkan dari workspace, jalankan `npm run deploy:package`. Hasilnya ada di `deployment/cpanel/upload/outside_public_html/` (application root di luar folder publik) dan `deployment/cpanel/upload/public_html/` (hanya file yang ditaruh di document root).

## Di luar `public_html`

Berdasarkan struktur akun seperti gambar, buat folder aplikasi sejajar dengan `public_html`, misalnya:

```text
/home/ashasad1/
├── asht-app/       # Application root Node.js, di luar public_html
└── public_html/    # Document root domain
```

Unggah **isi** folder `outside_public_html/` ke `/home/ashasad1/asht-app/`. Di cPanel, isi Application Root dengan `asht-app` dan Startup File dengan `server.cjs`.

- `app/`, `components/`, `lib/`, `public/`, `scripts/`, `mysql/`
- `middleware.js`, `next.config.mjs`, `postcss.config.mjs`
- `package.json`, `package-lock.json`
- `data/site-content.json` — private seed data for the MySQL migration; `data/messages.json` is not included.

Jangan unggah `.git/`, `.next/`, `node_modules/`, atau `.env.local`. Atur variabel `MYSQL_*` dan `ADMIN_*` di halaman **Setup Node.js App** cPanel. Pilih Node.js 20 atau lebih baru, set application startup file ke `server.cjs`, jalankan `npm install`, kemudian `npm run build` dan restart aplikasi.

Siapkan minimal `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `ADMIN_ROUTE_PATH=/admin`, `ADMIN_ACCESS_KEY` (acak dan panjang), serta `ADMIN_SESSION_SECRET` (acak minimal 32 karakter). Karena database cPanel Anda sudah ada, isi `MYSQL_DATABASE=ashasad1_web-ast` dan gunakan pengguna database cPanel yang sudah diberi hak akses ke database tersebut; jangan membuat database baru. Setelah aplikasi Node.js di cPanel memiliki variabel database, jalankan `npm run db:migrate` jika data lama memang tersedia di application root, lalu jalankan `npm run admin:create -- nama-admin`. Perintah migrasi hanya membuat tabel bila belum ada dan tidak menghapus isi database. Perintah pembuatan admin mencetak password acak satu kali; simpan dengan aman. Password admin tersimpan sebagai hash+sandi garam di tabel MySQL `admin_users`.

URL admin memerlukan dua tahap: buka `/admin?key=KUNCI_RAHASIA`, lalu masuk menggunakan akun yang dibuat di database. Jangan membagikan URL berkunci. Sesudah login, seluruh endpoint pengelolaan konten memeriksa sesi admin aktif.

## Di dalam `public_html`

Salin hanya file dari folder `public_html/` yang ada di samping dokumen ini:

- `.htaccess` — mengarahkan error Apache 404 ke halaman custom.
- `404.html` — halaman fallback statis jika error ditangani Apache.

Konten situs dan aset aplikasi normalnya disajikan oleh proses Next.js. Di **Setup Node.js App**, pilih domain utama dan URL root `/` bila tersedia. Jika cPanel sudah membuat `.htaccess` Passenger, jangan menimpanya; cadangkan dulu dan gabungkan baris `ErrorDocument 404 /404.html`. Jangan menyalin source, file `.env`, atau `node_modules` ke folder publik.

Halaman 404 utama juga tersedia sebagai `app/not-found.jsx` dan akan disajikan Next.js dengan status HTTP 404. Untuk pemetaan seluruh domain ke aplikasi Node.js dan pengaturan Passenger, ikuti pengaturan cPanel hosting yang digunakan karena konfigurasi proxy berbeda antar-provider.
