const postService = require('../services/postService');

const getPosts = async (req, res, next) => {
    try {
        const posts = await postService.listPublishedPosts();
        console.info(`[Posts] ${posts.length} registros enviados para ${req.ip} às ${new Date().toISOString()}`);
        res.json(posts);
    } catch (error) {
        next(error);
    }
};

const incrementViews = async (req, res, next) => {
    try {
        await postService.incrementPostViews(req.params.id);
        res.json({ message: 'Visualização contabilizada' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPosts,
    incrementViews
};
