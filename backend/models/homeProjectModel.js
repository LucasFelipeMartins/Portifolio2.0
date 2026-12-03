const mongoose = require('mongoose');
const UploadedImageSchema = require('./uploadedImageSchema');

/**
 * "Projetos home": os cards da seção "Projetos em Destaque" da página inicial.
 * É uma coleção separada de Projects para a home ter texto e ordem próprios.
 * Os campos *_en são a versão em inglês; sem eles, o texto em português vale
 * para os dois idiomas.
 */
const HomeProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    detail: { type: String },
    detail_en: { type: String },
    description: { type: String, required: true },
    description_en: { type: String },
    tags: [{ type: String }],
    image: { type: String },
    screenshot: { type: UploadedImageSchema },
    repo_url: { type: String },
    live_url: { type: String },
    order: { type: Number, default: 0 }
}, { timestamps: true });

const collectionName = process.env.HOME_PROJECTS_COLLECTION || 'ProjetosHome';

module.exports = mongoose.model('HomeProject', HomeProjectSchema, collectionName);
