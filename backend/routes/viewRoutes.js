const { Router } = require('express');
const pageContentService = require('../services/pageContentService');
const homeProjectService = require('../services/homeProjectService');

const router = Router();

// Os "Projetos em Destaque" vêm da coleção ProjetosHome. Se o banco estiver fora
// do ar ou vazio, a home usa a lista local em backend/data/homeProjects.js.
router.get('/', async (req, res, next) => {
    try {
        const homeProjects = await homeProjectService.listHomeProjectsSafely();
        res.render('index', pageContentService.getHomeViewModel(homeProjects));
    } catch (error) {
        next(error);
    }
});

router.get('/projetos', (req, res) => {
    res.render('projetos', pageContentService.getProjectsViewModel());
});

router.get('/certificados', (req, res) => {
    res.render('certificados', pageContentService.getCertificatesViewModel());
});

router.get('/livros', (req, res) => {
    res.render('livros', pageContentService.getBooksViewModel());
});

router.get('/blog', (req, res) => {
    res.render('blog', pageContentService.getBlogViewModel());
});

router.get('/blog/post', (req, res) => {
    res.render('post', pageContentService.getPostViewModel());
});

router.get('/contato', (req, res) => {
    res.render('contato', pageContentService.getContactViewModel());
});

module.exports = router;
