const mongoose = require('mongoose');
const UploadedImageSchema = require('./uploadedImageSchema');

/**
 * Posts do blog. O texto fica em `content` (markdown simples) e a página do
 * post é /blog/<slug>. Posts antigos, que só tinham `url`, continuam
 * funcionando: o card do blog leva para esse link.
 */
const PostSchema = new mongoose.Schema({
    title: { type: String, required: true },
    title_en: { type: String },
    slug: { type: String, unique: true, sparse: true },
    category: { type: String },
    description: { type: String },
    description_en: { type: String },
    content: { type: String },
    content_en: { type: String },
    tags: [{ type: String }],
    image: { type: String },
    cover: { type: UploadedImageSchema },
    published: { type: Boolean, default: true },
    publishedAt: { type: Date },
    readMinutes: { type: Number },
    views: { type: Number, default: 0 },
    // Campos dos posts antigos.
    url: { type: String },
    read_time: { type: String },
    date: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema, 'posts');
