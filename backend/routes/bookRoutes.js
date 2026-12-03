const { Router } = require('express');
const bookController = require('../controllers/bookController');
const bookService = require('../services/bookService');
const { mountImageRoute } = require('./imageRoutes');

const router = Router();

router.get('/', bookController.getBooks);
mountImageRoute(router, bookService.getBookImage);

module.exports = router;
