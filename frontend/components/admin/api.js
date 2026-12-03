/**
 * Chamadas do painel para /api/admin. A sessão vai no cookie HttpOnly que o
 * login grava: o JavaScript nunca vê a credencial.
 */
let handleUnauthorized = () => {};

export const onUnauthorized = (handler) => {
    handleUnauthorized = handler;
};

export const api = async (method, path, body) => {
    const response = await fetch(`/api/admin${path}`, {
        method,
        credentials: 'same-origin',
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
    });

    const isJson = (response.headers.get('content-type') || '').includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
        const error = new Error(data?.error || (response.status === 413
            ? 'A imagem é grande demais.'
            : 'Não foi possível falar com o servidor. Tente de novo.'));
        error.status = response.status;
        if (response.status === 401 && path !== '/login') {
            handleUnauthorized(error);
        }
        throw error;
    }

    return data;
};
