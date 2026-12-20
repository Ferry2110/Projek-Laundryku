CREATE DATABASE IF NOT EXISTS laundry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE laundry_db;

CREATE TABLE pengguna (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  peran ENUM('admin','staf') NOT NULL DEFAULT 'staf',
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pelanggan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  nomor_wa VARCHAR(20) NOT NULL UNIQUE,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE layanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  aktif TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE syarat_ketentuan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  versi INT NOT NULL,
  isi TEXT NOT NULL,
  berlaku_sejak TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor_pesanan VARCHAR(20) UNIQUE,
  kode_unik VARCHAR(40) NOT NULL UNIQUE,
  pelanggan_id INT NOT NULL,
  layanan_id INT NOT NULL,
  tanggal_masuk DATETIME DEFAULT CURRENT_TIMESTAMP,
  estimasi_selesai DATETIME NULL,
  selesai_pada DATETIME NULL,
  status_pengerjaan ENUM('antre','proses','selesai','dibatalkan') NOT NULL DEFAULT 'antre',
  status_pengambilan ENUM('belum_diambil','sudah_diambil','tidak_diambil') NOT NULL DEFAULT 'belum_diambil',
  total_harga DECIMAL(12,2) NULL,
  catatan TEXT NULL,
  sk_disampaikan TINYINT(1) NOT NULL DEFAULT 0,
  versi_sk INT NULL,
  alasan_batal VARCHAR(255) NULL,
  dibuat_oleh INT NULL,
  deleted_at DATETIME NULL,
  FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id),
  FOREIGN KEY (layanan_id) REFERENCES layanan(id),
  FOREIGN KEY (dibuat_oleh) REFERENCES pengguna(id),
  INDEX idx_status (status_pengerjaan, status_pengambilan)
);

CREATE TABLE item_pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT NOT NULL,
  jenis_pakaian VARCHAR(100) NOT NULL,
  jumlah INT NOT NULL,
  berat DECIMAL(6,2) NOT NULL,
  catatan_kondisi VARCHAR(255) NULL,
  FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE
);

CREATE TABLE riwayat_status (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT NOT NULL,
  jenis_status VARCHAR(20) NOT NULL,
  nilai_lama VARCHAR(30) NULL,
  nilai_baru VARCHAR(30) NOT NULL,
  diubah_oleh INT NULL,
  waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE
);

CREATE TABLE pesan_wa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT NOT NULL,
  jenis ENUM('diterima','selesai','pengingat') NOT NULL,
  status ENUM('terjadwal','terkirim','gagal','dibatalkan') NOT NULL DEFAULT 'terkirim',
  jadwal_kirim DATETIME DEFAULT CURRENT_TIMESTAMP,
  waktu_kirim DATETIME NULL,
  percobaan INT DEFAULT 0,
  pesan_error VARCHAR(255) NULL,
  FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE
);

CREATE TABLE pengaturan (
  kunci VARCHAR(50) PRIMARY KEY,
  nilai VARCHAR(500) NOT NULL
);

INSERT INTO layanan (nama) VALUES ('Cuci'), ('Cuci kering'), ('Cuci kering lipat'), ('Cuci kering setrika');
INSERT INTO syarat_ketentuan (versi, isi) VALUES (1, 'Isi syarat dan ketentuan laundry di sini.');
INSERT INTO pengaturan (kunci, nilai) VALUES ('interval_pengingat_hari', '3'), ('maks_pengingat', '3'), ('nama_laundry', 'Laundry Kami');