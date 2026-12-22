# 🎲 Dadu Dulu!

> *Belajar peluang itu gampangnya ya cuma soal: "seberapa mungkin sesuatu terjadi?" Dan dadu itu alat paling enak buat mulai.*

**Dadu Dulu!** adalah web edukasi interaktif buat memahami konsep peluang & kombinatorik lewat lemparan 1–10 dadu. Setiap hasil lemparan langsung dibedah: ruang sampel, kombinasi persis, angka kembar, total yang sama, sampai konsep komplemen — lengkap dengan rumus LaTeX (KaTeX) dan penjelasan santai bareng **Tyto** si burung hantu berkacamata. 🦉

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![KaTeX](https://img.shields.io/badge/KaTeX-329894?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=github)

---

## ✨ Fitur Utama

- 🎲 **Lempar 1–10 Dadu** — pilih jumlah dadu, tekan *LEMPAR!*, lihat hasilnya dalam dadu ber-pip warna komplementer yang kontras.
- 🧠 **4 Kartu Penjelasan Konsep Peluang**
  1. **Kombinasi Ini** — ruang sampel & kejadian spesifik (`P = 1 / 6ⁿ`).
  2. **Ada Angka yang Sama** — permutasi & multiset (kalau ada dadu kembar).
  3. **Total Sama, Jalan Beda** — distribusi & penjumlahan kejadian (menampilkan maks. 10 contoh acak + *"dan masih banyak lagi!"*).
  4. **Setidaknya Satu** — konsep komplemen (`1 − (5/6)ⁿ`) untuk ≥ 3 dadu.
- 📐 **Rumus Otomatis dengan KaTeX** — semua kotak rumus di-render pakai LaTeX asli, format desimal Indonesia (`0,46%`) dan notasi ilmiah (`1,65 × 10⁻⁶%`) buat peluang super kecil.
- 🦉 **Tyto si Maskot Interaktif**
  - Punya 7 ekspresi: `happy`, `curious`, `amazed`, `surprised`, `wink`, `thinking`, `grumpy`.
  - Klik Tyto di header → sapaan acak.
  - Klik Tyto di kartu → *speech bubble* fakta spesifik jumlah dadu (klik 2x buat nutup).
  - **Overexplain panel** khusus kalau peluangnya "hampir nol (≈ 0%)", kalau angka kembar, total ekstrem, dll.
  - Klik ikon dadu di kiri judul → Tyto protes: *"Eh, salah dadu!"* 😤
  - Kepala Tyto nongol di atas tumpukan dadu tiap kali lempar.
- 📚 **Tyto's Odds Box** — tombol di pojok kanan atas buat buka *floating modal* berisi **10 general fun facts + 10 general TMI** (diacak tiap buka, navigasi loop next/prev).
- 🕒 **Riwayat Lemparan**
  - Disimpan di `localStorage` (persisten walau di-refresh).
  - Modal pop-up urut dari terbaru ke terlama.
  - Timestamp relatif: `just now`, `X menit lalu`, `X jam lalu`; kalau ≥ 24 jam jadi tanggal + jam.
  - Klik item riwayat → balik ke penjelasan lemparan itu.
  - Tombol **🗑 Hapus Semua**.
- ⬆️ **Tombol Balik ke Atas** yang muncul otomatis saat scroll.
- 📱 **Responsif** — layout pakai tabel header & media query mobile.
- 🎨 **Gaya Pixelated Whimsical** — font `Pixelify Sans` + `VT323`, palet pastel hangat, *hard shadow* ala stiker, animasi bertahap (`steps(2)`).

---

## 🧮 Konsep Matematika yang Dicover

| Konsep | Contoh di Web |
|---|---|
| Ruang sampel & kejadian | Total kemungkinan `6ⁿ`, peluang kombinasi persis `1/6ⁿ` |
| Permutasi multiset | `n! / (n₁! n₂! ...)` untuk dadu kembar |
| Distribusi jumlah dadu | DP `countWaysSum(n, total)` + daftar kombinasi urutan penting vs pola multiset |
| Komplemen | `P(min. satu 6) = 1 − (5/6)ⁿ` |
| Bilangan sangat kecil ≠ nol | Notasi ilmiah + penjelasan Tyto *"HAMPIR NOL!"* |

---

## 🛠️ Tech Stack

- **HTML5** — struktur semantik, tabel header, modal
- **CSS3** — custom properties, hard shadows, animasi pixel steps
- **Vanilla JavaScript (ES Modules)** — tanpa framework, tanpa build step
- **KaTeX (CDN)** — render rumus LaTeX
- **Google Fonts** — `Pixelify Sans` (UI/teks) & `VT323` (angka & rumus)
- **localStorage** — simpan riwayat lemparan

**100% client-side. Tanpa backend, tanpa database, tanpa API key.**

---

## 📁 Struktur Folder

```text
dadu-dulu/
├── index.html        # Halaman utama
├── css/
│   └── style.css     # Semua styling, animasi, responsif, override KaTeX
├── js/
│   ├── math.js       # Rumus peluang, kombinasi, KaTeX helper, format angka
│   ├── dialog.js     # Sapaan Tyto, 10+10 general, specific 1–10 dadu
│   └── app.js        # State, render kartu, modal Odds Box & Riwayat, event
└── README.md
