// seed.js — create two default users (technician + dentist)
const db = require('./db');
const bcrypt = require('bcryptjs');

const seed = async () => {
  const techPass = bcrypt.hashSync('tech123', 10);
  const dentistPass = bcrypt.hashSync('dentist123', 10);

  db.serialize(() => {
    db.run(
      `INSERT OR IGNORE INTO users (email, password, role) VALUES (?,?,?)`,
      ['technician@example.com', techPass, 'technician']
    );

    db.run(
      `INSERT OR IGNORE INTO users (email, password, role) VALUES (?,?,?)`,
      ['dentist@example.com', dentistPass, 'dentist']
    );

    console.log('Seeded users: technician@example.com / tech123 and dentist@example.com / dentist123');
  });
};

seed();
