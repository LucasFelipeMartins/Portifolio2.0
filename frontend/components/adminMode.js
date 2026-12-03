/**
 * Ferramentas de administrador nas páginas públicas (trocar capas de projeto,
 * cadastrar e remover certificados). Aparecem sozinhas para quem entrou na
 * página /admin com usuário e senha: o login grava o cookie admin_hint, que só
 * serve de aviso. Quem decide se pode gravar é a sessão no servidor (cookie
 * HttpOnly), conferida em cada requisição.
 */
const HINT_COOKIE = /(?:^|;\s*)admin_hint=1(?:;|$)/;

let adminActive = false;

export const isAdmin = () => adminActive;

/** Sessão expirada (401): some com as ferramentas e leva de volta ao login. */
export const handleAdminAuthError = (error) => {
    if (error?.status !== 401) return false;
    if (window.confirm('Sua sessão de administrador expirou. Entrar de novo agora?')) {
        window.location.href = '/admin';
    }
    return true;
};

const logout = async () => {
    try {
        await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
        window.location.reload();
    }
};

export const initAdminMode = () => {
    adminActive = HINT_COOKIE.test(document.cookie);

    const bar = document.getElementById('admin-bar');
    if (bar) bar.hidden = !adminActive;
    document.body.classList.toggle('admin-active', adminActive && Boolean(bar));

    if (adminActive) {
        document.getElementById('admin-exit')?.addEventListener('click', logout);
    }

    return adminActive;
};
