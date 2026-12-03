// Se o banco demorar, a página não pode ficar presa esperando: a conexão do
// Mongoose segura as consultas por até 10 s quando está fora do ar.
const PAGE_QUERY_TIMEOUT_MS = 3000;

const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((resolve, reject) => setTimeout(() => reject(new Error(`sem resposta do banco em ${ms} ms`)), ms).unref?.())
]);

/**
 * Para as páginas renderizadas no servidor: nunca lança. Devolve null quando o
 * banco está fora do ar ou demorou, e a página usa o conteúdo local.
 */
const querySafely = async (label, query, ms = PAGE_QUERY_TIMEOUT_MS) => {
    try {
        return await withTimeout(query(), ms);
    } catch (error) {
        console.warn(`[${label}] indisponível, usando o conteúdo local:`, error.message);
        return null;
    }
};

module.exports = { withTimeout, querySafely, PAGE_QUERY_TIMEOUT_MS };
