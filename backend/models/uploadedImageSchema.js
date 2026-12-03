const mongoose = require('mongoose');

// Imagem enviada pelo painel /admin (capa de projeto, de livro, de post ou a
// foto do certificado). Fica no próprio documento: na Vercel o disco da função
// é efêmero, então um arquivo salvo em frontend/assets sumiria no próximo deploy.
const UploadedImageSchema = new mongoose.Schema({
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true }
}, { _id: false });

module.exports = UploadedImageSchema;
