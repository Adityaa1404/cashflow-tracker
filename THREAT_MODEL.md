# Threat Model & Security Review (THREAT_MODEL.md)

## 1. Threat Modeling (STRIDE Matrix)

| STRIDE Category | Potential Risk | Impact | Implemented Mitigation |
|---|---|---|---|
| **Spoofing** | Unauthorized access to financial data | Low (Local Single User) | Data disimpan secara lokal di browser client (LocalStorage); tidak ada credentials/token yang terekspos ke publik |
| **Tampering** | Data corruption / invalid JSON backup import | Medium | Validasi skema array (`wallets`, `transactions`) dan error handling sebelum commit import backup |
| **Repudiation** | Unintentional deletion of transactions | Medium | Fitur **Instant Undo (Toast 5 detik)** dan konfirmasi dialog `confirm()` sebelum penghapusan permanen |
| **Information Disclosure** | Shoulder surfing (orang lain melihat saldo saat di tempat umum) | High | **Privacy Mode (Toggle 👁️)** yang menyamarkan seluruh nominal menjadi `••••••••` |
| **Denial of Service** | Large number of transactions causing browser freeze | Low | Client-side indexing efisien, parsing tanggal ringan, dan pagination/virtual scroll ready |
| **Elevation of Privilege** | N/A | Low | Arsitektur personal finance murni tanpa ketergantungan server/multi-tenant |

---

## 2. Security Recommendations
1. Lakukan backup JSON secara berkala menggunakan tombol cadangan di navbar.
2. Gunakan mode penyamaran/privasi saat mencatat keuangan di kafe atau transportasi umum.
