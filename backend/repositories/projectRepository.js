const Project = require('../models/projectModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Project, { sort: { createdAt: -1 }, imageField: 'screenshot' });
