const mongoose = require('mongoose');
const messageRepository = require('../repositories/messageRepository');
const { createError } = require('../utils/imageUpload');

/** Mensagens do formulário de contato, para a caixa de entrada do painel /admin. */

const toAdminMessage = (doc) => ({
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    message: doc.message,
    read: Boolean(doc.read),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : ''
});

const assertValidId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError('Mensagem não encontrada.', 404);
    }
};

const saveMessage = ({ name, email, message }) => messageRepository.create({ name, email, message, read: false });

const listMessages = async () => (await messageRepository.findAll()).map(toAdminMessage);

const countMessages = async () => {
    const [total, unread] = await Promise.all([
        messageRepository.count(),
        messageRepository.count({ read: false })
    ]);
    return { total, unread };
};

const setMessageRead = async (id, read) => {
    assertValidId(id);
    const updated = await messageRepository.updateById(id, { set: { read: Boolean(read) } });
    if (!updated) {
        throw createError('Mensagem não encontrada.', 404);
    }
    return toAdminMessage(updated);
};

const deleteMessage = async (id) => {
    assertValidId(id);
    const deleted = await messageRepository.deleteById(id);
    if (!deleted) {
        throw createError('Mensagem não encontrada.', 404);
    }
};

module.exports = {
    saveMessage,
    listMessages,
    countMessages,
    setMessageRead,
    deleteMessage
};
