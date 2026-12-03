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
const { requireDatabase } = require('../config/database');

const router = Router();

router.get('/health', healthController.getHealth);
router.get('/test/db', requireDatabase, diagnosticsController.getDatabaseSnapshot);
// Sem banco, estas rotas respondem 503 na hora (e tentam reconectar) em vez de
// ficar 10 s presas e devolver "Erro interno do servidor".
router.use('/projects', requireDatabase, projectRoutes);
router.use('/home-projects', requireDatabase, homeProjectRoutes);
router.use('/books', requireDatabase, bookRoutes);
router.use('/certificates', requireDatabase, certificateRoutes);
router.use('/posts', requireDatabase, postRoutes);
router.use('/contact', contactRoutes);
router.use('/analytics', visitRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
