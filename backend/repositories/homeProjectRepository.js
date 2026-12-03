const HomeProject = require('../models/homeProjectModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(HomeProject, { sort: { order: 1, createdAt: 1 }, imageField: 'screenshot' });
