const Book = require('../models/bookModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Book, { sort: { createdAt: -1 }, imageField: 'cover' });
