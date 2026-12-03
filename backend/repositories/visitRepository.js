const Visit = require('../models/visitModel');

const create = (payload) => Visit.create(payload);

/**
 * Uma visita, um documento: o evento do servidor cria o registro e o evento do
 * navegador (com fuso e horário local) completa o mesmo documento.
 */
const upsertByFingerprint = ({ fingerprint, since, update, insert, source }) => Visit.findOneAndUpdate(
    { fingerprint, timestamp: { $gte: since } },
    {
        $set: update,
        $setOnInsert: insert,
        ...(source ? { $addToSet: { 'metadata.sources': source } } : {})
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
);

module.exports = {
    create,
    upsertByFingerprint
};
