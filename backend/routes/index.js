const { Router } = require('express');
const healthController = require('../controllers/healthController');
const diagnosticsController = require('../controllers/diagnosticsController');
const projectRoutes = require('./projectRoutes');
const homeProjectRoutes = require('./homeProjectRoutes');
const bookRoutes = require('./bookRoutes');
const certificateRoutes = require('./certificateRoutes');
const postRoutes = require('./postRoutes');
const contactRoutes = require('./contactRoutes');
const visitRoutes = require('./visitRoutes');
const adminRoutes = require('./adminRoutes');

const router = Router();

router.get('/health', healthController.getHealth);
router.get('/test/db', diagnosticsController.getDatabaseSnapshot);
router.use('/projects', projectRoutes);
router.use('/home-projects', homeProjectRoutes);
router.use('/books', bookRoutes);
router.use('/certificates', certificateRoutes);
router.use('/posts', postRoutes);
router.use('/contact', contactRoutes);
router.use('/analytics', visitRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
