const { Router } = require('express');
const projectController = require('../controllers/projectController');
const projectService = require('../services/projectService');
const { mountImageRoute } = require('./imageRoutes');

const router = Router();

router.get('/', projectController.getProjects);
mountImageRoute(router, projectService.getProjectImage);

module.exports = router;
