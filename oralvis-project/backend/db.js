// db.js — initializes SQLite DB and tables
const sqlite3 = require('sqlite3');
const path = require('path');
const dbFile = path.join(__dirname, 'oralvis.db');

const db = new sqlite3.Database(dbFile);

const initSql = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS scans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_name TEXT NOT NULL,
  patient_id TEXT NOT NULL,
  scan_type TEXT,
  region TEXT,
  image_url TEXT,
  upload_date TEXT,
  created_at INTEGER
);
`;

db.exec(initSql, (err) => {
  if (err) {
    console.error('DB init error', err);
  } else {
    console.log('Database initialized');
  }
});

module.exports = db;
