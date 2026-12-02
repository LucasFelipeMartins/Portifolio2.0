const mongoose = require('mongoose');

// A imagem fica no próprio documento: na Vercel o disco da função é efêmero, então
// um arquivo salvo em frontend/assets sumiria no próximo cold start.
const CertificateImageSchema = new mongoose.Schema({
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true }
}, { _id: false });

const CertificateSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subject: { type: String, required: true },
    issuer: { type: String, required: true },
    code: { type: String },
    issuedAt: { type: Date, required: true },
    url: { type: String },
    image: { type: CertificateImageSchema, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Certificate', CertificateSchema, 'certificates');
