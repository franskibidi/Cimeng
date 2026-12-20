# Prakarya Ceria

Dua halaman yang saling terhubung:

- `index.html` – web utama (Hero, Konfigurator 360°, Komponen, K3, Kalkulator HPP).
  Di bagian **Konfigurator 360°** ada tombol **"✨ Buat kreasimu sendiri"** → membuka `simulator.html`.
- `simulator.html` – simulator 7 tahap: Pipa kosong → Lubang (klik) → Cat (kuas) → Warna lampu → Rakit (urut) → Hasil → Simpan & kumpulkan.
  Tombol **Beranda** (header) dan **Kembali ke Beranda** (tahap akhir) mengembalikan ke `index.html#konfigurator`.

## Struktur
```
prakarya-ceria/
├─ index.html  css/style.css  js/{patterns,lamp,parts,k3,hpp}.js     web utama
├─ simulator.html  css/sim.css  js/{config,sim}.js                    simulator
└─ figma/                                                             file desain (html.to.design)
```
## Menjalankan
Buka `index.html` (atau `npx serve .`). Butuh internet untuk three.js (CDN). Offline/hosting final: unduh
https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js ke `js/three.min.js`, lalu ganti `src` three.js di **kedua** file HTML.

## Pengumpulan ke penyelenggara
Peserta mengunduh PNG + .json (posisi lubang, warna lampu, tekstur cat, nama). Untuk kirim otomatis, isi `submitUrl` di `js/config.js`
dengan URL Web App Google Apps Script:
```js
function doPost(e){const d=JSON.parse(e.postData.contents),f=DriveApp.getFolderById('ID_FOLDER_DRIVE'),
 n=(d.peserta.nama||'peserta').replace(/\W+/g,'_')+'_'+Date.now();
 f.createFile(n+'.json',e.postData.contents,'application/json');
 f.createFile(Utilities.newBlob(Utilities.base64Decode(d.gambar.split(',')[1]),'image/png',n+'.png'));
 return ContentService.createTextOutput('ok')}
```
Deploy sebagai Web app (Execute as: Me, Access: Anyone). `minLubang` (batas minimum lubang) juga diatur di `js/config.js`.
Rincian harga di `js/hpp.js` adalah asumsi; sesuaikan.
