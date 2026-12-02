/** Operações da capa enviada, iguais para Projects e ProjetosHome. */
const createImageRepository = (Model) => ({
    findImageById: (id) => Model.findById(id).select('screenshot').lean(),

    setScreenshot: (id, screenshot) => Model.findByIdAndUpdate(
        id,
        { $set: { screenshot } },
        { new: true, projection: { 'screenshot.data': 0 } }
    ).lean(),

    clearScreenshot: (id) => Model.findByIdAndUpdate(
        id,
        { $unset: { screenshot: 1 } },
        { new: true, projection: { 'screenshot.data': 0 } }
    ).lean()
});

module.exports = { createImageRepository };
