const { Router } = require('express');
const homeProjectService = require('../services/homeProjectService');
const { mountImageRoute } = require('./imageRoutes');

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        res.json(await homeProjectService.listHomeProjects());
    } catch (error) {
        next(error);
    }
});

mountImageRoute(router, homeProjectService.getHomeProjectImage);

module.exports = router;
