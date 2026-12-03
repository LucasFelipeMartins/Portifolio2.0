const mongoose = require('mongoose');

/** Depoimentos da seção "Recomendações" da home. */
const RecommendationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    // Iniciais do avatar; vazias, saem das duas primeiras palavras do nome.
    initials: { type: String },
    role: { type: String },
    role_en: { type: String },
    text: { type: String, required: true },
    text_en: { type: String },
    color: { type: String, default: 'primary' },
    order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Recommendation', RecommendationSchema, 'recommendations');
