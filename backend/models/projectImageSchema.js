const mongoose = require('mongoose');

// Capa enviada pelo modo administrador. Quando existe, tem prioridade sobre o
// campo `image` (caminho estático ou URL externa).
const ProjectImageSchema = new mongoose.Schema({
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true }
}, { _id: false });

module.exports = ProjectImageSchema;
