const mongoose = require('mongoose');

/** Mensagens enviadas pelo formulário da página de contato. */
const MessageSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true }
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema, 'messages');
