// utils/pdfGenerator.js — generate PDF for a scan using pdfkit
const PDFDocument = require('pdfkit');
const axios = require('axios');

async function generatePdfForScan(res, scan) {
  // scan: { id, patient_name, patient_id, scan_type, region, image_url, upload_date }
  try {
    const doc = new PDFDocument({ margin: 40 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=scan_${scan.id}.pdf`);

    doc.pipe(res);

    doc.fontSize(18).text('OralVis — Scan Report', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Patient Name: ${scan.patient_name}`);
    doc.text(`Patient ID: ${scan.patient_id}`);
    doc.text(`Scan Type: ${scan.scan_type || 'N/A'}`);
    doc.text(`Region: ${scan.region || 'N/A'}`);
    doc.text(`Upload Date: ${scan.upload_date || 'N/A'}`);

    doc.moveDown();

    // Fetch image as buffer
    if (scan.image_url) {
      try {
        const response = await axios.get(scan.image_url, { responseType: 'arraybuffer' });
        const imageBuffer = Buffer.from(response.data, 'binary');
        const maxImageWidth = 450;
        try {
          doc.image(imageBuffer, { fit: [maxImageWidth, 400], align: 'center' });
        } catch (err) {
          doc.moveDown();
          doc.text('Image could not be embedded');
        }
      } catch (err) {
        doc.moveDown();
        doc.text('Image could not be fetched to embed.');
      }
    }

    doc.end();
  } catch (err) {
    console.error('PDF generation error', err);
    // If response hasn't been sent, send error JSON:
    try {
      if (!res.headersSent) res.status(500).json({ message: 'PDF generation failed' });
    } catch (_) {}
  }
}

module.exports = generatePdfForScan;
