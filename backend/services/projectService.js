const projectRepository = require('../repositories/projectRepository');
const { createImageService } = require('./imageService');

const images = createImageService(projectRepository, { basePath: '/api/projects', notFoundMessage: 'Projeto não encontrado.' });

const toPublicProject = ({ screenshot, __v, ...doc }) => ({
    ...doc,
    id: String(doc._id),
    image: images.resolveImageUrl({ ...doc, screenshot }),
    hasUploadedImage: images.hasUpload({ screenshot })
});

const listProjects = async () => {
    const projects = await projectRepository.findAll();
    return projects.map(toPublicProject);
};

module.exports = {
    images,
    listProjects,
    getProjectImage: images.getImage
};
