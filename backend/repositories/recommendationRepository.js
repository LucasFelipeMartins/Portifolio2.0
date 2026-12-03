const Recommendation = require('../models/recommendationModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Recommendation, { sort: { order: 1, createdAt: 1 } });
