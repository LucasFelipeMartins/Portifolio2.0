const HomeProject = require('../models/homeProjectModel');
const { createImageRepository } = require('./projectImageRepository');

const findAll = () => HomeProject.find()
    .select('-screenshot.data')
    .sort({ order: 1, createdAt: 1 })
    .lean();

module.exports = {
    findAll,
    ...createImageRepository(HomeProject)
};
