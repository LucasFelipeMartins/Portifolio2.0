const Experience = require('../models/experienceModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Experience, { sort: { order: 1, createdAt: 1 } });
