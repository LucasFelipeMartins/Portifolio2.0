const { Router } = require('express');
const projectController = require('../controllers/projectController');
const projectService = require('../services/projectService');
const { mountProjectImageRoutes } = require('./projectImageRoutes');

const router = Router();

router.get('/', projectController.getProjects);

mountProjectImageRoutes(router, {
    name: 'Projects',
    getImage: projectService.getProjectImage,
    setImage: projectService.setProjectImage,
    clearImage: projectService.clearProjectImage
});

module.exports = router;
