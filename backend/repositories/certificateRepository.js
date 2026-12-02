const Certificate = require('../models/certificateModel');

// A listagem nunca carrega os bytes das imagens: elas são servidas uma a uma.
const findAll = () => Certificate.find()
    .select('-image.data')
    .sort({ issuedAt: -1, createdAt: -1 })
    .lean();

const findImageById = (id) => Certificate.findById(id)
    .select('image updatedAt')
    .lean();

const create = (data) => Certificate.create(data);

const deleteById = (id) => Certificate.findByIdAndDelete(id).select('_id').lean();

module.exports = {
    findAll,
    findImageById,
    create,
    deleteById
};
