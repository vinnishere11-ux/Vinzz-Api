# Cara Ganti Apikey Api Kamu
- Masuk Ke Folder ./settings/config.json nah cari
  "apikey": [
    "vinzz",
    "vinzz-free"
- kamu ubah aja misal
  "apikey": [
    "vinzz_penyefong",
    "vinzz-femboy"
   

# Cara Ganti Apikey Vanzz Api 
- daftar atau signin di web apiz.vsunsee.qzz.io lalu di bagian dashboard ada apikey copy aja
- masuk File  .env kamu lalu ganti bgian TEMPELDISINI dengan apikey kamu yang terdaftar di vanz api
  
# Cara Penambahan Fitur Api
step1
- misal mau menambahkan fitur base64 converter nih nah contoh script nya seperti ini: 
//Note: Agar Terdeteksi Penggunaan Apikey Harus Menggunakan Path /api.
module.exports = function (app) {
  app.get('/api/base64/tools', async (req, res) => {
    const { text, mode = 'encode' } = req.query;
    if (!text) {
      return res.status(400).json({ status: false, message: 'Parameter text wajib diisi.' });
    }
    if (!['encode', 'decode'].includes(mode)) {
      return res.status(400).json({ status: false, message: 'Parameter mode harus encode atau decode.' });
    }
    const result = mode === 'encode' ? Buffer.from(text, 'utf8').toString('base64') : Buffer.from(text, 'base64').toString('utf8');
    res.json({ status: true, mode, result });
  });
};

- Lalu Simpan Ke Folder ./api/Apitools/base64.js jangan samakan path file dengan endpoint  route. 
- jadi pemanggilan api ini ya /api/base64/tools karena disini tertulis di base64.js app.get('/api/base64/tools', async (req, res) => { 

step2
- masuk ke folder  ./list/endpoints.json didalamnya adalah list endpoint yang telah di cocokan dengan route api. 
jadi cukup tambahkan seperti ini, contoh:

        "name": "Base64",
        "desc": "Encode atau decode teks Base64",
        "status": "Active",
        "path": "/api/base64/tools?apikey=&text=&mode=",
        "petunjuk": "Contoh: /api/base64/tools?apikey=&text=Halo+Vinzz&mode=encode"

- ingat bagian ini harus sama dengan route api base64.js         "path": "/api/base64/tools?apikey=&text=&mode=",
- jika sudah silahkan deploy ulang😑


#Cara Menambahkan Page Baru
aku kasi contoh nambahin page tools
step1
- buat file index.html isinya page tools kamu lalu simpan di folder ./pages/Tools/

step 2
- disini kamu akses di web https://domainmu.com/pages/Tools/index.html bakal kena 404 nih nah lakuin cara ini:

- masuk ke file  ./index.js lalu cari // Routes Halaman
- disitu sudah ada contoh routing nah aku mau nambahin page tools nih jadi aku tambahin

app.get('/tools', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'Tools', 'index.html'));
});

- bagian ini __dirname, 'pages', 'Tools', 'index.html')); ini harus di arahkan ke file html yang akan di tambahkan. 
- di karenakan file nya ada di   ./pages/Tools/index.html jadi seperti ini dirname, 'pages', 'Tools', 'index.html'));
- setelah itu coba akses di web https://domainmu.com/pages

