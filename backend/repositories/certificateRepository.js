const Certificate = require('../models/certificateModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Certificate, { sort: { issuedAt: -1, createdAt: -1 }, imageField: 'image' });
