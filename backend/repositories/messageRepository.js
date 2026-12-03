const Message = require('../models/messageModel');
const { createCrudRepository } = require('./crudRepository');

module.exports = createCrudRepository(Message, { sort: { createdAt: -1 } });
