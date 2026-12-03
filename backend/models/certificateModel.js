const mongoose = require('mongoose');
const UploadedImageSchema = require('./uploadedImageSchema');

const CertificateSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subject: { type: String, required: true },
    issuer: { type: String, required: true },
    code: { type: String },
    issuedAt: { type: Date, required: true },
    url: { type: String },
    image: { type: UploadedImageSchema, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Certificate', CertificateSchema, 'certificates');
