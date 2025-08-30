// routes/scans.js
const express = require('express');
const router = express.Router();
const { authenticate, authorizeRole } = require('../middleware/auth');
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage });
const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');
dotenv.config();
const db = require('../db');
const generatePdfForScan = require('../utils/pdfGenerator');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Technician upload endpoint
router.post(
  '/',
  authenticate,
  authorizeRole(['technician']),
  upload.single('scanImage'),
  (req, res) => {
    const { patientName, patientId, scanType, region } = req.body;
    const file = req.file;
    if (!patientName || !patientId || !file) return res.status(400).json({ message: 'Missing fields' });

    // Upload buffer to Cloudinary via upload_stream
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'oralvis_scans' },
      (error, result) => {
        if (error) {
          console.error('Cloudinary error', error);
          return res.status(500).json({ message: 'Image upload failed' });
        }

        const imageUrl = result.secure_url;
        const uploadDate = new Date().toISOString();
        const createdAt = Date.now();

        const sql = `INSERT INTO scans (patient_name, patient_id, scan_type, region, image_url, upload_date, created_at) VALUES (?,?,?,?,?,?,?)`;
        db.run(sql, [patientName, patientId, scanType || 'RGB', region || 'Unknown', imageUrl, uploadDate, createdAt], function (err) {
          if (err) {
            console.error('DB insert error', err);
            return res.status(500).json({ message: 'DB insert failed' });
          }

          const insertedId = this.lastID;
          db.get(`SELECT * FROM scans WHERE id = ?`, [insertedId], (err, row) => {
            if (err) return res.status(500).json({ message: 'DB fetch failed' });
            res.json({ scan: row });
          });
        });
      }
    );

    stream.end(file.buffer);
  }
);

// Dentist list endpoint
router.get('/', authenticate, authorizeRole(['dentist']), (req, res) => {
  const sql = `SELECT * FROM scans ORDER BY created_at DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    res.json({ scans: rows });
  });
});

// Download per-scan PDF
router.get('/:id/pdf', authenticate, authorizeRole(['dentist']), (req, res) => {
  const id = req.params.id;
  db.get(`SELECT * FROM scans WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!row) return res.status(404).json({ message: 'Scan not found' });

    generatePdfForScan(res, row);
  });
});

module.exports = router;
