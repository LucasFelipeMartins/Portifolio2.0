const { Router } = require('express');
const pageContentService = require('../services/pageContentService');
const homeProjectService = require('../services/homeProjectService');
const experienceService = require('../services/experienceService');
const recommendationService = require('../services/recommendationService');
const postService = require('../services/postService');

const router = Router();

// Projetos em destaque, experiências e recomendações vêm do banco. Se ele
// estiver fora do ar (ou a coleção vazia), a home usa o conteúdo de backend/data.
router.get('/', async (req, res, next) => {
    try {
        const [homeProjects, experiences, recommendations] = await Promise.all([
            homeProjectService.listHomeProjectsSafely(),
            experienceService.listExperiencesSafely(),
            recommendationService.listRecommendationsSafely()
        ]);
        res.render('index', pageContentService.getHomeViewModel({ homeProjects, experiences, recommendations }));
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

// O artigo que antes ficava fixo nesta rota agora é um post do banco.
router.get('/blog/post', (req, res) => {
    res.redirect(301, '/blog/seu-projeto-realmente-precisava-de-next-js');
});

router.get('/blog/:slug', async (req, res) => {
    try {
        const post = await postService.getPostPage(req.params.slug);
        if (!post) {
            return res.status(404).render('404', pageContentService.getNotFoundViewModel({
                title: 'Post não encontrado',
                message: 'Este post não existe ou ainda não foi publicado.',
                i18nTitle: 'notfound_post_title',
                i18nMessage: 'notfound_post_text'
            }));
        }
        res.render('post', pageContentService.getPostViewModel(post));
    } catch (error) {
        console.error('[Blog] Falha ao carregar o post:', error.message);
        res.status(503).render('404', pageContentService.getNotFoundViewModel({
            code: '',
            title: 'Blog indisponível',
            message: 'Não foi possível carregar este post agora. Tente de novo em instantes.',
            i18nTitle: 'notfound_down_title',
            i18nMessage: 'notfound_down_text'
        }));
    }
});

router.get('/contato', (req, res) => {
    res.render('contato', pageContentService.getContactViewModel());
});

// Página de login e painel. Os dados só chegam pela API, depois do login.
router.get('/admin', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.render('admin', pageContentService.getAdminViewModel());
});

module.exports = router;
