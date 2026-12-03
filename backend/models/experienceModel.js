const mongoose = require('mongoose');

/**
 * Itens da linha do tempo "Experiências Profissionais" da home. Os campos *_en
 * são a versão em inglês; vazios, o português vale para os dois idiomas.
 */
const ExperienceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    title_en: { type: String },
    subtitle: { type: String, required: true },
    subtitle_en: { type: String },
    dateRange: { type: String, required: true },
    dateRange_en: { type: String },
    duration: { type: String },
    duration_en: { type: String },
    // Ícone do círculo da linha do tempo (classe do Font Awesome) ou, sem ele,
    // um texto curto como "B7".
    nodeIcon: { type: String },
    nodeText: { type: String },
    bullets: [{ type: String }],
    bullets_en: [{ type: String }],
    tags: [{ type: String }],
    order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Experience', ExperienceSchema, 'experiences');
