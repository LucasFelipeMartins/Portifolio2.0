const Project = require('../models/projectModel');
const { createImageRepository } = require('./projectImageRepository');

// A listagem nunca carrega os bytes das capas enviadas: elas são servidas uma a uma.
const findAll = () => Project.find()
    .select('-screenshot.data')
    .sort({ createdAt: -1 })
    .lean();

module.exports = {
    findAll,
    ...createImageRepository(Project)
};
