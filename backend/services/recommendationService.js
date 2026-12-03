const recommendationRepository = require('../repositories/recommendationRepository');
const { querySafely } = require('../utils/safeQuery');

/** Para a home: null quando o banco está fora do ar (a página usa a lista local). */
const listRecommendationsSafely = () => querySafely('Recomendações', () => recommendationRepository.findAll());

module.exports = { listRecommendationsSafely };
