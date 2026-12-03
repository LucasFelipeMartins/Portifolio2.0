const experienceRepository = require('../repositories/experienceRepository');
const { querySafely } = require('../utils/safeQuery');

/** Para a home: null quando o banco está fora do ar (a página usa a lista local). */
const listExperiencesSafely = () => querySafely('Experiências', () => experienceRepository.findAll());

module.exports = { listExperiencesSafely };
