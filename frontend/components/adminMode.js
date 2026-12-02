/**
 * Modo administrador, compartilhado por home, projetos e certificados.
 * Abrir qualquer página com ?admin liga o modo; ele continua ligado nesta aba
 * (sessionStorage) até clicar em "Sair". A chave nunca sai do navegador a não
 * ser no cabeçalho Authorization das rotas que gravam no banco.
 */
const FLAG_KEY = 'adminMode';
const KEY_KEY = 'adminKey';

const session = {
    get: (key) => {
        try {
            return sessionStorage.getItem(key) || '';
        } catch (error) {
            return '';
        }
    },
    set: (key, value) => {
        try {
            if (value) sessionStorage.setItem(key, value);
            else sessionStorage.removeItem(key);
        } catch (error) {
            /* sessionStorage indisponível: vale só enquanto a página estiver aberta */
        }
    }
};

let adminActive = false;

export const isAdmin = () => adminActive;

export const getAdminKey = () => document.getElementById('admin-key')?.value.trim() || '';

export const focusAdminKey = () => document.getElementById('admin-key')?.focus();

export const authHeaders = () => ({ headers: { Authorization: `Bearer ${getAdminKey()}` } });

export const initAdminMode = () => {
    if (new URLSearchParams(window.location.search).has('admin')) {
        session.set(FLAG_KEY, '1');
    }

    adminActive = session.get(FLAG_KEY) === '1';

    const bar = document.getElementById('admin-bar');
    const keyInput = document.getElementById('admin-key');
    if (!bar || !keyInput) return adminActive;

    bar.hidden = !adminActive;
    document.body.classList.toggle('admin-active', adminActive);
    if (!adminActive) return false;

    keyInput.value = session.get(KEY_KEY);
    keyInput.addEventListener('input', () => session.set(KEY_KEY, keyInput.value.trim()));

    document.getElementById('admin-exit')?.addEventListener('click', () => {
        session.set(FLAG_KEY, '');
        session.set(KEY_KEY, '');
        const url = new URL(window.location.href);
        url.searchParams.delete('admin');
        window.location.replace(url.toString());
    });

    return true;
};
