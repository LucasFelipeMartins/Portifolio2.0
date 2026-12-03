/**
 * Operações de banco comuns a todas as coleções editadas pelo painel /admin.
 *
 * `imageField` é o campo que guarda a imagem enviada (Buffer). As consultas de
 * listagem e edição nunca carregam os bytes dela: a imagem é servida à parte,
 * pela rota /:id/image de cada coleção.
 */
const createCrudRepository = (Model, { sort = { createdAt: -1 }, imageField = null } = {}) => {
    const withoutImageData = imageField ? { [`${imageField}.data`]: 0 } : {};

    const stripImageData = (doc) => {
        if (doc && imageField && doc[imageField]) {
            const { data, ...meta } = doc[imageField];
            return { ...doc, [imageField]: meta };
        }
        return doc;
    };

    const buildUpdate = ({ set = {}, unset = {} }) => ({
        ...(Object.keys(set).length ? { $set: set } : {}),
        ...(Object.keys(unset).length ? { $unset: unset } : {})
    });

    return {
        modelName: Model.modelName,
        imageField,

        findAll: (filter = {}) => Model.find(filter).select(withoutImageData).sort(sort).lean(),

        findById: (id) => Model.findById(id).select(withoutImageData).lean(),

        findOne: (filter) => Model.findOne(filter).select(withoutImageData).lean(),

        count: (filter = {}) => Model.countDocuments(filter),

        create: async (data) => stripImageData((await Model.create(data)).toObject()),

        updateById: (id, changes) => Model.findByIdAndUpdate(id, buildUpdate(changes), {
            returnDocument: 'after',
            runValidators: true,
            projection: withoutImageData
        }).lean(),

        deleteById: (id) => Model.findByIdAndDelete(id).select('_id').lean(),

        findImageById: (id) => Model.findById(id).select(`${imageField} updatedAt`).lean(),

        increment: (id, field) => Model.findByIdAndUpdate(id, { $inc: { [field]: 1 } }).select('_id').lean(),

        /** Grava a ordem da lista: o primeiro id recebe order 1, o segundo 2... */
        reorder: (ids) => Model.bulkWrite(ids.map((id, index) => ({
            updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } } }
        })))
    };
};

module.exports = { createCrudRepository };
