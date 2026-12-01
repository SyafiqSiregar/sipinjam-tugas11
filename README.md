# SIPINJAM (Sistem Peminjaman Ruang Kampus)

Aplikasi web peminjaman ruang kampus (Tugas 11 CAK3EAB3 Komputasi Awan dan Terdistribusi, Kelompok Bebas, IF-48-07).

## Arsitektur Kode
- `backend/server.py`: REST API HTTP/JSON memakai Python 3 stdlib (`http.server`) tanpa database (data tersimpan di dict in-memory sesuai spesifikasi Tugas 9).
- `frontend/`: Antarmuka web statis (`index.html`, `styles.css`, `app.js`) yang berkomunikasi dengan back-end melalui protokol HTTP (`fetch`).
- `tests/test_api.py`: Pengujian otomatis endpoint HTTP, CRUD, validasi bentrok jadwal (HTTP 409), dan sinkronisasi status ruangan.
- `scripts/sipinjam_monitor.sh`: Script Bash pemantauan resource Linux AWS EC2 (Soal 3).

## Cara Menjalankan
1. Jalankan server Back-End (port 8000):
   ```bash
   python backend/server.py
   ```
2. Di terminal kedua, jalankan server statis Front-End (port 3000):
   ```bash
   python -m http.server 3000 --directory frontend
   ```
3. Buka `http://127.0.0.1:3000` di browser.

## Akun Uji Coba
- Mahasiswa: `budi@telkomuniversity.ac.id` / `password123`
- Dosen: `sari@telkomuniversity.ac.id` / `password123`
- Admin: `admin@telkomuniversity.ac.id` / `admin123`

## Pengujian
```bash
python tests/test_api.py
```

## Endpoint REST HTTP
- `GET /health`
- `POST /auth/login`, `POST /auth/register`
- `GET/POST /users`, `GET/PUT/DELETE /users/{id}`
- `GET/POST /rooms`, `GET/PUT/DELETE /rooms/{id}`, `GET /rooms/{id}/availability?tanggal=YYYY-MM-DD`
- `GET/POST /bookings`, `GET/PUT/DELETE /bookings/{id}`
