const homeProjectRepository = require('../repositories/homeProjectRepository');
const { createProjectImageService } = require('./projectImageService');

const images = createProjectImageService(homeProjectRepository, '/api/home-projects');

// Se o banco demorar, a home não pode ficar presa esperando: a conexão do
// Mongoose segura as consultas por até 10 s quando está fora do ar.
const HOME_QUERY_TIMEOUT_MS = 3000;

const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((resolve, reject) => setTimeout(() => reject(new Error(`sem resposta do banco em ${ms} ms`)), ms).unref?.())
]);

const toPublicHomeProject = ({ screenshot, __v, ...doc }) => ({
    id: String(doc._id),
    title: doc.title,
    detail: doc.detail || '',
    detail_en: doc.detail_en || '',
    description: doc.description,
    description_en: doc.description_en || '',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    image: images.resolveImageUrl({ ...doc, screenshot }),
    hasUploadedImage: Boolean(screenshot?.contentType),
    repo_url: doc.repo_url || '',
    live_url: doc.live_url || '',
    order: doc.order ?? 0
});

const listHomeProjects = async () => {
    const projects = await homeProjectRepository.findAll();
    return projects.map(toPublicHomeProject);
};

/**
 * Para a renderização da home: nunca lança. Devolve null quando o banco está
 * fora do ar ou demorou, e a página cai na lista local.
 */
const listHomeProjectsSafely = async () => {
    try {
        return await withTimeout(listHomeProjects(), HOME_QUERY_TIMEOUT_MS);
    } catch (error) {
        console.warn('[Home] Projetos da home indisponíveis, usando a lista local:', error.message);
        return null;
    }
};

module.exports = {
    listHomeProjects,
    listHomeProjectsSafely,
    getHomeProjectImage: images.getImage,
    setHomeProjectImage: images.setImage,
    clearHomeProjectImage: images.clearImage
};
