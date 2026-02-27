const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
// Agar file di folder uploads bisa diakses via URL
app.use('/uploads', express.static('uploads'));

// Konfigurasi Penyimpanan (Mirip Storage di Laravel)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const comicTitle = req.body.title || 'untitled';
        const dir = `./uploads/${comicTitle}`;
        
        // Buat folder berdasarkan judul komik jika belum ada
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // Simpan dengan nama asli agar urutan halaman terjaga
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// API: Upload Komik (Multiple Images)
app.post('/api/upload', upload.array('pages'), (req, res) => {
    res.json({ 
        message: 'Komik berhasil diupload!',
        count: req.files.length 
    });
});

// API: Ambil Daftar Komik
app.get('/api/comics', (req, res) => {
    const folders = fs.readdirSync('./uploads');
    const comics = folders.map(folder => {
        const files = fs.readdirSync(`./uploads/${folder}`);
        return {
            title: folder,
            pages: files.sort().map(file => `http://localhost:5000/uploads/${folder}/${file}`)
        };
    });
    res.json(comics);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend melayang di port ${PORT}`));