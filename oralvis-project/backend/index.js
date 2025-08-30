// index.js — main server
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRouter = require('./routes/auth');
const scansRouter = require('./routes/scans');

app.use('/auth', authRouter);
app.use('/scans', scansRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`OralVis backend listening on port ${PORT}`);
});
