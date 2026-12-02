const { Router } = require('express');
const homeProjectService = require('../services/homeProjectService');
const { mountProjectImageRoutes } = require('./projectImageRoutes');

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        res.json(await homeProjectService.listHomeProjects());
    } catch (error) {
        next(error);
    }
});

mountProjectImageRoutes(router, {
    name: 'ProjetosHome',
    getImage: homeProjectService.getHomeProjectImage,
    setImage: homeProjectService.setHomeProjectImage,
    clearImage: homeProjectService.clearHomeProjectImage
});

module.exports = router;
