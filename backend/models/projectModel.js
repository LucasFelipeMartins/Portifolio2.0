const mongoose = require('mongoose');
const UploadedImageSchema = require('./uploadedImageSchema');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    description_en: { type: String },
    date: { type: String },
    tags: [{ type: String }],
    category: { type: String },
    // Capa padrão: caminho em /assets ou link externo.
    image: { type: String },
    // Capa enviada pelo painel. Quando existe, tem prioridade sobre `image`.
    screenshot: { type: UploadedImageSchema },
    status: { type: String },
    repo_url: { type: String },
    live_url: { type: String }
}, { timestamps: true });

const collectionName = process.env.PROJECTS_COLLECTION || 'Projects';

module.exports = mongoose.model('Project', ProjectSchema, collectionName);
