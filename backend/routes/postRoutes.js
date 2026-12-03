const { Router } = require('express');
const postController = require('../controllers/postController');
const postService = require('../services/postService');
const { mountImageRoute } = require('./imageRoutes');

const router = Router();

router.get('/', postController.getPosts);
router.patch('/:id/view', postController.incrementViews);
mountImageRoute(router, postService.getPostImage);

module.exports = router;
