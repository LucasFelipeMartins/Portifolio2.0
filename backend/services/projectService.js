const projectRepository = require('../repositories/projectRepository');
const { createProjectImageService } = require('./projectImageService');

const images = createProjectImageService(projectRepository, '/api/projects');

const toPublicProject = ({ screenshot, __v, ...doc }) => ({
    ...doc,
    id: String(doc._id),
    image: images.resolveImageUrl({ ...doc, screenshot }),
    hasUploadedImage: Boolean(screenshot?.contentType)
});

const listProjects = async () => {
    const projects = await projectRepository.findAll();
    return projects.map(toPublicProject);
};

module.exports = {
    listProjects,
    getProjectImage: images.getImage,
    setProjectImage: images.setImage,
    clearProjectImage: images.clearImage
};
