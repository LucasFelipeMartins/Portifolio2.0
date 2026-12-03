const mongoose = require('mongoose');
const UploadedImageSchema = require('./uploadedImageSchema');

const BookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    // Capa por link (ex.: a imagem da Amazon). A enviada pelo painel tem prioridade.
    image: { type: String },
    cover: { type: UploadedImageSchema },
    category: { type: String },
    status: { type: String },
    amazon_link: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Book', BookSchema, 'books');
