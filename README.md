# Fajar Transport — Website Rebuild (Next.js + Payload CMS 3.0)

Website resmi modern **PT. FajarCemerlang BinaKharisma (Fajar Transport)** yang dibangun ulang menggunakan **Next.js App Router + Payload CMS 3.0 + Tailwind CSS v4 + Framer Motion**, dirancang 100% harmonis dengan logo resmi Fajar Transport (*White Sanctuary Header + Horizon Cobalt Navy + Sunrise Amber + Exclusive WhatsApp Emerald*) dan alur konversi **Pure WhatsApp (tanpa booking online)**.

## Fitur Utama
- **Interactive Armada & Seat-to-POV Explorer:** Denah vektor data-driven untuk **Big Bus 45 Seat (2-2)**, **Big Bus 60 Seat (2-3)**, dan **Medium Bus 29 Seat (2-2)**. Klik kursi mana saja untuk memicu animasi **3D Camera-Dive** menuju POV kabin penumpang lengkap dengan drag-to-look, mode **Siang / Malam**, mode **Tandai Kursi Panitia / VIP**, dan **Share Deep-Link POV ke Grup WA**.
- **Pure WhatsApp Concierge Funnel:** Quick Inquiry 3-field di Hero, tombol WA kontekstual per bus & kursi, serta Sticky WA + Telepon di tampilan mobile.
- **Payload CMS 3.0 (`/admin`):** Admin dapat mengubah nomor WA, template pesan, armada bus, foto POV kabin (Zona Depan/Tengah/Belakang), layanan, fasilitas, daftar klien, visi-misi, hingga lokasi 3 pool tanpa menyentuh kode.
- **Dual Database Ready:** Otomatis menggunakan **SQLite** untuk development lokal (*zero setup*), dan otomatis beralih ke **PostgreSQL 16** saat deploy di VPS lewat Docker Compose.

---

## Menjalankan di Komputer Lokal (Windows / Mac / Linux)

```bash
# 1. Install dependensi (sudah dilakukan jika baru selesai setup)
npm install --legacy-peer-deps

# 2. (Opsional) Seed data awal Fajar Transport ke database SQLite lokal
npm run seed

# 3. Jalankan dev server
npm run dev
```

- Website Frontend: `http://localhost:3000`
- Dashboard Payload CMS Admin: `http://localhost:3000/admin` *(saat pertama kali buka `/admin`, buat akun Super Admin pertama Anda)*

---

## Deploy ke VPS Sendiri (Docker Compose + PostgreSQL)

1. Upload repo ini ke VPS Linux Anda (Ubuntu/Debian dengan Docker & Docker Compose terpasang).
2. Buat file `.env` di VPS:
   ```env
   POSTGRES_PASSWORD=password_database_kuat_anda
   PAYLOAD_SECRET=kode_rahasia_acak_minimal_32_karakter
   NEXT_PUBLIC_SITE_URL=https://fajartransport.com
   APP_PORT=3000
   ```
3. Jalankan stack produksi (Next.js + Payload CMS + PostgreSQL 16):
   ```bash
   docker compose up -d --build
   ```
4. Isi data awal armada, klien, fasilitas, dan 3 pool ke PostgreSQL (cukup sekali):
   ```bash
   docker compose exec app node src/seed/runSeed.ts
   ```
5. Pasang reverse proxy **Nginx / Caddy / Traefik** di VPS mengarah ke `127.0.0.1:3000` dengan SSL Let's Encrypt, lalu buka `https://fajartransport.com/admin` untuk membuat akun admin pertama!

## Mengganti Foto POV Kabin dengan Foto Asli Armada
Masuk ke `/admin` → **Konten Website → Jenis Bus & Denah Kursi** → pilih bus → unggah foto kabin asli (bisa hasil kamera wide/Insta360) pada kolom **Foto POV Zona Depan / Tengah / Belakang**. Perubahan langsung tampil di website!
