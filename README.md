🏗️ Arsitektur Sistem

┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (SPA)                    │
│                         Port: 3000                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Nginx API Gateway                      │
│                         Port: 80                            │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  Auth Service │    │Employee Service│    │Purchasing Svc │
│   Port: 8001  │    │   Port: 8002  │    │   Port: 8003  │
│   (Laravel)   │    │   (Laravel)   │    │   (Laravel)   │
└───────┬───────┘    └───────┬───────┘    └───────┬───────┘
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│   MySQL       │    │   MySQL       │    │   MySQL       │
│   db_auth     │    │   db_hrm      │    │db_purchasing  │
│   Port: 3306  │    │   Port: 3307  │    │   Port: 3308  │
└───────────────┘    └───────────────┘    └───────────────┘
                                                    │
                                                    ▼
                                            ┌───────────────┐
                                            │     Redis     │
                                            │   Port: 6379  │
                                            └───────────────┘

📦 Teknologi

| **Layer**           | **Teknologi**                              |
|----------------------|--------------------------------------------|
| Backend              | Laravel 10/11 (PHP 8.2)                    |
| Frontend             | React.js + Vite                            |
| Database             | MySQL 8.0                                  |
| Cache                | Redis                                      |
| API Gateway          | Nginx                                      |
| Containerization     | Docker + Docker Compose                    |
| Authentication       | JWT (Centralized Auth Service)             |

⚙️ Prasyarat
Pastikan Anda sudah menginstall:

Docker Desktop (versi 20.10+)

RAM minimal 8GB (disarankan 16GB)

Git (opsional, untuk clone)


## 🚀 Cara Menjalankan

## 1. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/anyartech-fullstack.git
   cd anyartech-fullstack

## 2. Jalankan Aplikasi

⚡ **CUKUP SATU PERINTAH!**

```bash
docker-compose up -d

```bash
Start-Sleep -Seconds 30

## 3. Verifikasi Semua Container Berjalan

Jalankan perintah berikut untuk memastikan semua service sudah aktif:

```bash
docker-compose ps

## ⚙️ Konfigurasi Environment

**Copy file `.env.example` menjadi `.env`** di setiap service:
   ```bash
   cp auth-service/.env.example auth-service/.env
   cp employee-service/.env.example employee-service/.env
   cp purchasing-service/.env.example purchasing-service/.env
   cp frontend/.env.example frontend/.env

Contoh output:

NAME                 STATUS          PORTS
auth-service         Up              0.0.0.0:8001->8001/tcp
employee-service     Up              0.0.0.0:8002->8002/tcp
purchasing-service   Up              0.0.0.0:8003->8003/tcp
frontend             Up              0.0.0.0:3000->3000/tcp
mysql-auth           Up (healthy)    0.0.0.0:3306->3306/tcp
mysql-employee       Up (healthy)    0.0.0.0:3307->3306/tcp
mysql-purchasing     Up (healthy)    0.0.0.0:3308->3306/tcp
redis                Up (healthy)    0.0.0.0:6379->6379/tcp
nginx-gateway        Up              0.0.0.0:80->80/tcp

## 4. Akses Aplikasi

Buka browser dan akses:

```text
http://localhost:3000

## 5. Login

| **Email**                  | **Password**   | **Role**             |
|-----------------------------|----------------|----------------------|
| superadmin@anyartech.com    | password123    | Super Admin          |
| adminhrd@anyartech.com      | password123    | Admin HRD            |
| adminpurchasing@anyartech.com | password123  | Admin Purchasing     |
| adminbdg@anyartech.com      | password123    | Admin Cabang Bandung |
| staffpurchasing@anyartech.com | password123  | Staff Purchasing     |
| karyawan@anyartech.com      | password123    | Karyawan             |

---

## 🔌 Service & Ports

| **Service**         | **External Port** | **Internal Port** | **Keterangan**                          |
|----------------------|-------------------|-------------------|------------------------------------------|
| Auth Service         | 8001              | 8001              | JWT Authentication & User Management     |
| Employee Service     | 8002              | 8002              | HRIS - Karyawan, Cabang, Jabatan         |
| Purchasing Service   | 8003              | 8003              | Vendor, Item, Purchase Order             |
| Frontend             | 3000              | 3000              | React SPA                                |
| API Gateway          | 80                | 80                | Nginx Reverse Proxy                      |
| MySQL Auth           | 3306              | 3306              | Database db_auth                         |
| MySQL Employee       | 3307              | 3306              | Database db_hrm                          |
| MySQL Purchasing     | 3308              | 3306              | Database db_purchasing                   |
| Redis                | 6379              | 6379              | Cache & Session                          |

---

## 🌐 API Endpoints

### Auth Service (`http://localhost:8001`)

| **Method** | **Endpoint**           | **Keterangan**                          |
|------------|------------------------|------------------------------------------|
| POST       | /api/auth/login        | Login (email + password) → JWT           |
| POST       | /api/auth/refresh      | Refresh access token                     |
| POST       | /api/auth/logout       | Logout (blacklist token)                 |
| GET        | /api/auth/me           | Profil user (dengan token)               |
| GET        | /api/auth/users        | List users (Superadmin only)             |
| POST       | /api/auth/users        | Create user (Superadmin only)            |
| PUT        | /api/auth/users/{id}   | Update user (Superadmin only)            |

---

### Employee Service (`http://localhost:8002`)

| **Method** | **Endpoint**                  | **Keterangan**                  |
|------------|-------------------------------|----------------------------------|
| GET        | /api/branches                 | List cabang                      |
| POST       | /api/branches                 | Create cabang                    |
| GET        | /api/branches/active          | List cabang aktif (PUBLIC)       |
| GET        | /api/branches/hierarchy       | Tree cabang                      |
| GET        | /api/positions                | List jabatan                     |
| POST       | /api/positions                | Create jabatan                   |
| GET        | /api/positions/hierarchy      | Tree jabatan                     |
| GET        | /api/employees                | List karyawan (dengan filter)    |
| POST       | /api/employees                | Create karyawan                  |
| GET        | /api/employees/{id}           | Detail karyawan                  |
| GET        | /api/employees/{id}/org-tree  | Struktur organisasi              |

---

### Purchasing Service (`http://localhost:8003`)

| **Method** | **Endpoint**                          | **Keterangan**                  |
|------------|---------------------------------------|----------------------------------|
| GET        | /api/vendors                          | List vendor                      |
| POST       | /api/vendors                          | Create vendor                    |
| GET        | /api/vendors/{id}/purchase-history    | Riwayat PO vendor                |
| GET        | /api/items                            | List item                        |
| POST       | /api/items                            | Create item                      |
| GET        | /api/purchase-orders                  | List PO (dengan filter)          |
| POST       | /api/purchase-orders                  | Create PO (status: draft)        |
| GET        | /api/purchase-orders/{id}             | Detail PO                        |
| PUT        | /api/purchase-orders/{id}/items       | Edit items (hanya draft)         |
| PATCH      | /api/purchase-orders/{id}/submit      | Submit PO → submitted            |
| PATCH      | /api/purchase-orders/{id}/approve     | Approve PO → approved            |
| PATCH      | /api/purchase-orders/{id}/reject      | Reject PO → rejected             |
| PATCH      | /api/purchase-orders/{id}/receive     | Receive PO → received            |
| PATCH      | /api/purchase-orders/{id}/cancel      | Cancel PO → cancelled            |
| GET        | /api/purchase-orders/{id}/pdf         | Download PDF PO (BONUS)          |


## 📊 Fitur Aplikasi

### ✅ HRIS Module
- Dashboard HRIS (statistik karyawan, cabang, divisi)
- Manajemen Karyawan (CRUD, filter, org-tree)
- Manajemen Cabang (hierarki parent-child)
- Manajemen Jabatan (hierarki atasan-bawahan)
- Manajemen User (CRUD, role, toggle active)

### ✅ Purchasing Module
- Dashboard Purchasing (statistik PO, status breakdown)
- Manajemen Vendor (CRUD, search, purchase history)
- Manajemen Item (CRUD, category, last_price)
- Manajemen Purchase Order (6 status, workflow approval)
- Generate PDF Purchase Order (**BONUS**)
- Redis Caching untuk `GET /branches` (**BONUS**)

### ✅ Security
- JWT Authentication (Centralized Auth Service)
- 6 Role System (Superadmin, Admin HRD, Admin Cabang, Karyawan, Admin Purchasing, Staff Purchasing)
- Route Guard per role di Frontend
- Auto-refresh JWT token


📁 Struktur Direktori
text
anyartech-fullstack/
├── docker-compose.yml          # Docker Compose utama
├── .env.example                 # Environment variables template
├── .gitignore                   # File yang diabaikan Git
├── README.md                    # Dokumentasi ini
├── auth-service/                # Auth Service (Laravel 10)
│   ├── Dockerfile
│   ├── .env.example
│   ├── app/
│   ├── routes/
│   └── database/
├── employee-service/            # Employee Service (Laravel 10)
│   ├── Dockerfile
│   ├── .env.example
│   ├── app/
│   ├── routes/
│   └── database/
├── purchasing-service/          # Purchasing Service (Laravel 11)
│   ├── Dockerfile
│   ├── .env.example
│   ├── app/
│   ├── routes/
│   └── database/
├── frontend/                    # React Frontend
│   ├── Dockerfile.dev
│   ├── package.json
│   └── src/
└── nginx/
    └── nginx.conf              # Nginx API Gateway config
📝 Catatan Penting
Database antar-service TERISOLASI (db_auth, db_hrm, db_purchasing)

JWT hanya di Auth Service, service lain validasi token via HTTP ke Auth Service

Data cabang di PO disimpan sebagai SNAPSHOT (branch_name, branch_code) agar historis tidak berubah

Aplikasi berjalan di localhost via Docker Compose (tidak perlu deploy ke server production)


## 🎁 BONUS YANG DIIMPLEMENTASIKAN
Aplikasi ini memiliki beberapa fitur bonus yang menambah nilai lebih:

---

### 1. ✅ Redis Caching untuk `GET /branches` (+5 poin)

**Deskripsi:**
Data cabang dari Employee Service di-cache di Redis untuk mengurangi beban request dan meningkatkan performa.

- **Lokasi:** `purchasing-service/app/Http/Controllers/PurchaseOrderController.php`

**Cara Kerja:**
- Request pertama ke `/api/branches` akan mengambil data dari Employee Service
- Data disimpan di Redis dengan TTL 1 jam
- Request berikutnya akan mengambil data dari cache Redis
- Performa lebih cepat dan mengurangi beban server

**Cara Test Redis Cache:**
```bash
# Cek apakah Redis aktif
docker-compose exec redis redis-cli ping
# Output: PONG

# Cek isi cache Redis
docker-compose exec redis redis-cli keys "*"
docker-compose exec redis redis-cli get "branches_active"

# Cek log untuk melihat cache
docker-compose logs purchasing-service | grep "Redis"


## 2. ✅ Generate PDF Dokumen PO (+5 poin)

Deskripsi:
Purchase Order dapat diunduh dalam format PDF dengan layout profesional.

Lokasi: purchasing-service/app/Http/Controllers/PDFController.php

Endpoint: GET /api/purchase-orders/{id}/pdf

Fitur PDF:

Header dengan logo perusahaan

Informasi PO lengkap (nomor, cabang, vendor, tanggal)

Tabel item dengan quantity, unit, harga, subtotal

Total amount

Status PO dengan warna

Signature area (Pemohon, Atasan, Manager)

Footer dengan tanggal cetak

Cara Test PDF:

# Login dulu
curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@anyartech.com","password":"password123"}'

# Download PDF (ganti YOUR_TOKEN dengan hasil login)
curl -o po.pdf "http://localhost:8003/api/purchase-orders/1/pdf?token=YOUR_TOKEN"

Atau dari Frontend:

Buka detail Purchase Order

Klik tombol Download PDF

File PDF akan otomatis terunduh

### 3. ✅ Unit Test & Integration Test (+5 poin)

**Deskripsi:**
Aplikasi dilengkapi dengan unit test dan integration test untuk memastikan kualitas dan stabilitas kode.

- **Total Test:** 15 tests

| **Service**        | **Lokasi Test**                                      | **Jumlah Test** |
|---------------------|------------------------------------------------------|-----------------|
| Auth Service        | `auth-service/tests/Unit/AuthTest.php`               | 5 tests         |
| Employee Service    | `employee-service/tests/Feature/EmployeeTest.php`    | 5 tests         |
| Purchasing Service  | `purchasing-service/tests/Feature/PurchaseOrderTest.php` | 5 tests     |

---

**Detail Test:**

- **Auth Service (5 tests):**
  - ✅ test_user_can_register  
  - ✅ test_user_can_login  
  - ✅ test_invalid_login_returns_error  
  - ✅ test_token_validation  
  - ✅ test_logout_blacklist  

- **Employee Service (5 tests):**
  - ✅ test_can_create_branch  
  - ✅ test_can_create_position  
  - ✅ test_can_create_employee  
  - ✅ test_soft_delete_employee  
  - ✅ test_branch_hierarchy  

- **Purchasing Service (5 tests):**
  - ✅ test_can_create_vendor  
  - ✅ test_can_create_item  
  - ✅ test_can_create_purchase_order  
  - ✅ test_po_status_flow  
  - ✅ test_generate_po_number  

---

**Cara Menjalankan Test:**
```bash
# Jalankan semua test di Auth Service
docker-compose exec auth-service php artisan test

# Jalankan semua test di Employee Service
docker-compose exec employee-service php artisan test

# Jalankan semua test di Purchasing Service
docker-compose exec purchasing-service php artisan test

# Jalankan test spesifik
docker-compose exec employee-service php artisan test --filter=EmployeeTest

# Jalankan test spesifik method
docker-compose exec employee-service php artisan test --filter=test_can_create_employee


## 📊 RINGKASAN BONUS

| **Bonus**                          | **Status**              | **Poin** |
|------------------------------------|-------------------------|----------|
| Redis Caching untuk `GET /branches` | ✅ SELESAI              | +5       |
| Generate PDF Dokumen PO             | ✅ SELESAI              | +5       |
| Unit Test / Integration Test        | ✅ SELESAI (15 tests)   | +5       |
| gRPC antar Service                  | ❌ Belum                | 0        |



📞 Kontak
Untuk pertanyaan atau kendala, silakan hubungi:

Email: mbagusfaisal11@gmail.com

WhatsApp: +62 882-1852-3154

📄 Lisensi
© 2026 BagusFaisal. All rights reserved.