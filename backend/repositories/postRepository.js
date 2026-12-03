const Post = require('../models/postModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Post, { sort: { publishedAt: -1, createdAt: -1 }, imageField: 'cover' });
