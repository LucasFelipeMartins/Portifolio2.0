import { escapeHtml, safeUrl } from '/components/html.js';
import { initThemeToggle } from '/components/themeToggle.js';
import { api, onUnauthorized } from '/components/admin/api.js';
import { openForm, closeForm, initForm } from '/components/admin/form.js';

/**
 * Painel /admin: login com usuário e senha e, depois dele, as seções descritas
 * pelo servidor (GET /api/admin/resources) mais a caixa de mensagens do
 * formulário de contato. A navegação usa o hash da URL (#/blog, #/mensagens...).
 */

const state = {
    username: '',
    resources: [],
    summary: null,
    items: {},
    messages: [],
    messageFilter: 'all',
    search: '',
    route: ''
};

const $ = (id) => document.getElementById(id);

const MESSAGES_ROUTE = 'mensagens';
const HOME_ROUTE = 'visao-geral';

/* ==================== UTILIDADES ==================== */

let toastTimer = null;
const toast = (message, tone = 'success') => {
    const element = $('admin-toast');
    element.innerHTML = `<i class="fa-solid ${tone === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i> ${escapeHtml(message)}`;
    element.dataset.tone = tone;
    element.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        element.hidden = true;
    }, 3200);
};

const showError = (error) => {
    if (error?.status !== 401) toast(error?.message || 'Algo deu errado.', 'error');
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const timeAgo = (iso) => {
    const date = new Date(iso);
    const seconds = Math.round((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'agora mesmo';
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `há ${plural(minutes, 'minuto', 'minutos')}`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `há ${plural(hours, 'hora', 'horas')}`;
    const days = Math.round(hours / 24);
    if (days < 7) return `há ${plural(days, 'dia', 'dias')}`;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};

const initialsOf = (name = '') => {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const findResource = (key) => state.resources.find((resource) => resource.key === key);

/* ==================== TELAS: LOGIN x PAINEL ==================== */

const showScreen = (screen) => {
    $('admin-boot').hidden = true;
    $('admin-login').hidden = screen !== 'login';
    $('admin-shell').hidden = screen !== 'panel';
    $('admin-logout').hidden = screen !== 'panel';
    $('admin-user').hidden = screen !== 'panel';
    $('admin-menu-btn').hidden = screen !== 'panel';
};

const setLoginFeedback = (message) => {
    const feedback = $('admin-login-feedback');
    feedback.textContent = message;
    feedback.hidden = !message;
};

const showLogin = (message = '') => {
    closeForm({ force: true });
    showScreen('login');
    setLoginFeedback(message);
    $('admin-password').value = '';
    ($('admin-username').value ? $('admin-password') : $('admin-username')).focus();
};

const initLogin = () => {
    const form = $('admin-login-form');
    const submit = $('admin-login-submit');

    $('admin-password-toggle').addEventListener('click', (event) => {
        const input = $('admin-password');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        event.currentTarget.innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
        event.currentTarget.setAttribute('aria-label', show ? 'Esconder senha' : 'Mostrar senha');
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const username = $('admin-username').value.trim();
        const password = $('admin-password').value;
        if (!username || !password) {
            setLoginFeedback('Informe o usuário e a senha.');
            return;
        }

        const label = submit.innerHTML;
        submit.disabled = true;
        submit.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>&nbsp; Entrando...';
        setLoginFeedback('');

        try {
            const { username: name } = await api('POST', '/login', { username, password });
            await startPanel(name);
        } catch (error) {
            setLoginFeedback(error.message);
            $('admin-password').select();
        } finally {
            submit.disabled = false;
            submit.innerHTML = label;
        }
    });
};

const logout = async () => {
    try {
        await api('POST', '/logout');
    } catch (error) {
        /* a sessão já tinha acabado */
    }
    state.username = '';
    showLogin('Você saiu do painel.');
};

/* ==================== MENU LATERAL ==================== */

const setMenuOpen = (open) => {
    document.body.classList.toggle('admin-menu-open', open);
    $('admin-menu-btn').setAttribute('aria-expanded', String(open));
};

const renderNav = () => {
    const counts = state.summary?.counts || {};
    const unread = state.summary?.messages?.unread || 0;
    const link = (route, icon, label, badge = '', badgeTone = '') => `
        <a href="#/${route}" class="admin-nav-link${state.route === route ? ' active' : ''}" data-route="${route}">
            <i class="${icon}" aria-hidden="true"></i>
            <span>${escapeHtml(label)}</span>
            ${badge !== '' ? `<span class="admin-badge${badgeTone ? ` admin-badge-${badgeTone}` : ''}">${badge}</span>` : ''}
        </a>`;

    $('admin-nav').innerHTML = `
        ${link(HOME_ROUTE, 'fa-solid fa-gauge-high', 'Visão geral')}
        ${link(MESSAGES_ROUTE, 'fa-regular fa-envelope', 'Mensagens', unread || '', unread ? 'alert' : '')}
        <p class="admin-nav-heading">Conteúdo do site</p>
        ${state.resources.map((resource) => link(resource.key, resource.icon, resource.label, counts[resource.key] ?? '')).join('')}`;
};

const refreshSummary = async () => {
    try {
        state.summary = await api('GET', '/summary');
        renderNav();
    } catch (error) {
        showError(error);
    }
};

/* ==================== VISÃO GERAL ==================== */

const renderDashboard = async () => {
    const content = $('admin-content');
    await refreshSummary();
    const { counts = {}, messages = { total: 0, unread: 0 } } = state.summary || {};

    let recent = [];
    try {
        state.messages = await api('GET', '/messages');
        recent = state.messages.slice(0, 3);
    } catch (error) {
        showError(error);
    }

    const card = (route, icon, value, label, note = '') => `
        <a href="#/${route}" class="stat-card admin-stat">
            <i class="${icon}" aria-hidden="true"></i>
            <h3>${value}</h3>
            <p>${escapeHtml(label)}</p>
            ${note ? `<span class="admin-stat-note">${escapeHtml(note)}</span>` : ''}
        </a>`;

    content.innerHTML = `
        <div class="admin-section-head">
            <div>
                <h1>Olá, ${escapeHtml(state.username)}!</h1>
                <p>Tudo o que aparece no site, num lugar só. Escolha uma seção para ver, editar, excluir ou adicionar.</p>
            </div>
            <div class="admin-section-actions">
                <button type="button" class="btn btn-solid" data-quick="posts"><i class="fa-solid fa-pen-nib"></i> Novo post</button>
                <button type="button" class="btn btn-outline" data-quick="certificates"><i class="fa-solid fa-award"></i> Novo certificado</button>
            </div>
        </div>

        <div class="admin-stats">
            ${card(MESSAGES_ROUTE, 'fa-regular fa-envelope', messages.unread, messages.unread === 1 ? 'Mensagem não lida' : 'Mensagens não lidas', `${messages.total} no total`)}
            ${state.resources.map((resource) => card(resource.key, resource.icon, counts[resource.key] ?? 0, resource.label)).join('')}
        </div>

        <div class="admin-panel">
            <div class="admin-panel-head">
                <h2><i class="fa-regular fa-envelope"></i> Mensagens recentes</h2>
                <a href="#/${MESSAGES_ROUTE}" class="btn-link-project">Ver todas <i class="fa-solid fa-arrow-right"></i></a>
            </div>
            ${recent.length
                ? `<ul class="admin-messages admin-messages-compact">${recent.map((message) => renderMessage(message, { compact: true })).join('')}</ul>`
                : '<p class="admin-empty-text">Nenhuma mensagem ainda. Elas chegam pelo formulário da página de contato.</p>'}
        </div>`;
};

/* ==================== MENSAGENS ==================== */

const renderMessage = (message, { compact = false } = {}) => {
    const subject = encodeURIComponent('Re: seu contato pelo portfólio');
    // O @ fica sem codificar: alguns programas de e-mail não entendem %40.
    const mailto = `mailto:${encodeURIComponent(message.email).replace(/%40/g, '@')}?subject=${subject}`;
    return `
        <li class="admin-message${message.read ? '' : ' is-unread'}" data-id="${escapeHtml(message.id)}">
            <div class="admin-message-head">
                <div class="recom-avatar" aria-hidden="true">${escapeHtml(initialsOf(message.name))}</div>
                <div class="admin-message-who">
                    <strong>${escapeHtml(message.name)}</strong>
                    <a href="${escapeHtml(mailto)}">${escapeHtml(message.email)}</a>
                </div>
                <time datetime="${escapeHtml(message.createdAt)}" title="${escapeHtml(new Date(message.createdAt).toLocaleString('pt-BR'))}">${escapeHtml(timeAgo(message.createdAt))}</time>
            </div>
            <p class="admin-message-text${compact ? ' is-compact' : ''}">${escapeHtml(message.message)}</p>
            ${compact ? '' : `
                <div class="admin-message-actions">
                    <a href="${escapeHtml(mailto)}" class="btn-link-project"><i class="fa-solid fa-reply"></i> Responder por e-mail</a>
                    <button type="button" class="btn-link-project btn-link-ghost" data-action="toggle-read">
                        <i class="fa-regular ${message.read ? 'fa-envelope' : 'fa-envelope-open'}"></i> ${message.read ? 'Marcar como não lida' : 'Marcar como lida'}
                    </button>
                    <button type="button" class="btn-link-project btn-link-danger" data-action="delete-message">
                        <i class="fa-regular fa-trash-can"></i> Excluir
                    </button>
                </div>`}
        </li>`;
};

const renderMessagesList = () => {
    const list = $('admin-message-list');
    if (!list) return;
    const visible = state.messageFilter === 'unread' ? state.messages.filter((message) => !message.read) : state.messages;
    const unread = state.messages.filter((message) => !message.read).length;

    document.querySelectorAll('[data-message-filter]').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.messageFilter === state.messageFilter);
    });
    $('admin-count-all').textContent = state.messages.length;
    $('admin-count-unread').textContent = unread;

    list.innerHTML = visible.length
        ? visible.map((message) => renderMessage(message)).join('')
        : `<li class="admin-empty">
                <i class="fa-regular fa-envelope-open fa-2x"></i>
                <p>${state.messageFilter === 'unread' ? 'Nenhuma mensagem não lida.' : 'Nenhuma mensagem ainda. Elas chegam pelo formulário da página de contato.'}</p>
            </li>`;
};

const renderMessages = async () => {
    const content = $('admin-content');
    content.innerHTML = `
        <div class="admin-section-head">
            <div>
                <h1><i class="fa-regular fa-envelope"></i> Mensagens</h1>
                <p>Quem escreveu pelo formulário da página de contato. Cada mensagem também chega no seu e-mail.</p>
            </div>
        </div>
        <div class="filter-pills admin-filter-pills">
            <button type="button" class="filter-pill" data-message-filter="all">Todas (<span id="admin-count-all">…</span>)</button>
            <button type="button" class="filter-pill" data-message-filter="unread">Não lidas (<span id="admin-count-unread">…</span>)</button>
        </div>
        <ul class="admin-messages" id="admin-message-list">
            <li class="admin-empty"><i class="fa-solid fa-spinner fa-spin fa-2x"></i></li>
        </ul>`;

    try {
        state.messages = await api('GET', '/messages');
        renderMessagesList();
    } catch (error) {
        showError(error);
    }
};

const updateMessage = async (id, action) => {
    const message = state.messages.find((item) => item.id === id);
    if (!message) return;

    try {
        if (action === 'delete-message') {
            if (!window.confirm(`Excluir a mensagem de ${message.name}? Isso não tem volta.`)) return;
            await api('DELETE', `/messages/${encodeURIComponent(id)}`);
            state.messages = state.messages.filter((item) => item.id !== id);
            toast('Mensagem excluída.');
        } else {
            const updated = await api('PATCH', `/messages/${encodeURIComponent(id)}`, { read: !message.read });
            Object.assign(message, updated);
        }
        renderMessagesList();
        refreshSummary();
    } catch (error) {
        showError(error);
    }
};

/* ==================== SEÇÕES (CRUD) ==================== */

const renderThumb = (resource, summary) => {
    if (summary.avatar) {
        const tone = summary.avatar.color === 'secondary' ? ' recom-avatar-secondary' : summary.avatar.color === 'pink' ? ' recom-avatar-pink' : '';
        return `<div class="admin-item-thumb is-avatar"><div class="recom-avatar${tone}">${escapeHtml(summary.avatar.text)}</div></div>`;
    }
    if (summary.icon || summary.badgeText) {
        return `<div class="admin-item-thumb is-node">${summary.icon
            ? `<i class="${escapeHtml(summary.icon)}"></i>`
            : `<span>${escapeHtml(summary.badgeText)}</span>`}</div>`;
    }
    const thumb = safeUrl(summary.thumb);
    const shape = summary.thumbShape === 'book' ? ' is-book' : '';
    return thumb
        ? `<div class="admin-item-thumb${shape}"><img src="${thumb}" alt="" loading="lazy"></div>`
        : `<div class="admin-item-thumb${shape} is-empty"><i class="${escapeHtml(resource.icon)}"></i></div>`;
};

const renderItem = (resource, item, index, total) => {
    const { summary } = item;
    const link = safeUrl(summary.link);
    const canReorder = resource.ordered && !state.search;
    const badges = (summary.badges || []).map((badge) => `<span class="admin-badge admin-badge-${escapeHtml(badge.tone || 'muted')}">${escapeHtml(badge.label)}</span>`).join('');

    return `
        <li class="admin-item" data-id="${escapeHtml(item.id)}">
            ${renderThumb(resource, summary)}
            <button type="button" class="admin-item-body" data-action="edit">
                <span class="admin-item-title">${escapeHtml(summary.title)} ${badges}</span>
                <span class="admin-item-meta">${(summary.meta || []).map(escapeHtml).join(' · ')}</span>
            </button>
            <div class="admin-item-actions">
                ${canReorder ? `
                    <button type="button" class="admin-icon-btn" data-action="up" title="Subir" aria-label="Subir"${index === 0 ? ' disabled' : ''}><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="admin-icon-btn" data-action="down" title="Descer" aria-label="Descer"${index === total - 1 ? ' disabled' : ''}><i class="fa-solid fa-arrow-down"></i></button>` : ''}
                ${link ? `<a href="${link}" class="admin-icon-btn" target="_blank" rel="noopener" title="Ver no site" aria-label="Ver no site"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
                <button type="button" class="admin-icon-btn" data-action="edit" title="Editar" aria-label="Editar"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="admin-icon-btn is-danger" data-action="delete" title="Excluir" aria-label="Excluir"><i class="fa-regular fa-trash-can"></i></button>
            </div>
        </li>`;
};

const matchesSearch = (item) => {
    if (!state.search) return true;
    const haystack = `${item.summary.title} ${(item.summary.meta || []).join(' ')}`
        .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return haystack.includes(state.search);
};

const renderItems = (resource) => {
    const list = $('admin-item-list');
    if (!list) return;
    const items = state.items[resource.key] || [];
    const visible = items.filter(matchesSearch);

    $('admin-item-count').textContent = state.search
        ? `${visible.length} de ${plural(items.length, 'item', 'itens')}`
        : plural(items.length, 'item', 'itens');

    const importBox = $('admin-import');
    if (importBox) importBox.hidden = items.length > 0;

    if (!items.length) {
        list.innerHTML = `<li class="admin-empty"><i class="${escapeHtml(resource.icon)} fa-2x"></i><p>Nenhum ${escapeHtml(resource.singular)} cadastrado ainda.</p></li>`;
        return;
    }
    if (!visible.length) {
        list.innerHTML = '<li class="admin-empty"><i class="fa-solid fa-magnifying-glass fa-2x"></i><p>Nada encontrado com essa busca.</p></li>';
        return;
    }
    list.innerHTML = visible.map((item, index) => renderItem(resource, item, index, visible.length)).join('');
};

const loadItems = async (resource) => {
    state.items[resource.key] = await api('GET', `/${resource.key}`);
    renderItems(resource);
};

const renderResource = async (resource) => {
    state.search = '';
    const content = $('admin-content');
    const publicUrl = safeUrl(resource.publicUrl);

    content.innerHTML = `
        <div class="admin-section-head">
            <div>
                <h1><i class="${escapeHtml(resource.icon)}"></i> ${escapeHtml(resource.label)}</h1>
                <p>${escapeHtml(resource.description)}</p>
            </div>
            <div class="admin-section-actions">
                ${publicUrl ? `<a href="${publicUrl}" class="btn btn-outline" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Ver no site</a>` : ''}
                <button type="button" class="btn btn-solid" data-action="new"><i class="fa-solid fa-plus"></i> Novo ${escapeHtml(resource.singular)}</button>
            </div>
        </div>

        ${resource.defaultsCount ? `
            <div class="admin-callout" id="admin-import" hidden>
                <i class="fa-solid fa-circle-info"></i>
                <div>
                    <strong>Esta seção ainda está vazia no banco.</strong>
                    <p>${escapeHtml(resource.emptyNote || 'O site tem conteúdo padrão para esta seção no código.')}
                    Importe esse conteúdo para poder editar tudo por aqui.</p>
                </div>
                <button type="button" class="btn btn-solid" data-action="import">
                    <i class="fa-solid fa-file-import"></i> Importar conteúdo atual (${plural(resource.defaultsCount, 'item', 'itens')})
                </button>
            </div>` : ''}

        <div class="admin-toolbar">
            <div class="admin-search">
                <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input type="search" class="form-control" id="admin-search" placeholder="Buscar em ${escapeHtml(resource.label.toLowerCase())}..." aria-label="Buscar">
            </div>
            <span class="admin-count" id="admin-item-count"></span>
        </div>
        ${resource.ordered ? '<p class="admin-hint"><i class="fa-solid fa-arrow-down-short-wide"></i> A ordem desta lista é a ordem em que os itens aparecem no site. Use as setas para mudar.</p>' : ''}

        <ul class="admin-list" id="admin-item-list">
            <li class="admin-empty"><i class="fa-solid fa-spinner fa-spin fa-2x"></i></li>
        </ul>`;

    $('admin-search').addEventListener('input', (event) => {
        state.search = event.target.value.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        renderItems(resource);
    });

    try {
        await loadItems(resource);
    } catch (error) {
        showError(error);
        $('admin-item-list').innerHTML = `<li class="admin-empty"><i class="fa-solid fa-triangle-exclamation fa-2x"></i><p>${escapeHtml(error.message)}</p></li>`;
    }
};

const openEditor = (resource, item = null) => {
    openForm({
        resource,
        item,
        onSaved: async (saved, { created }) => {
            toast(created ? `${resource.singular[0].toUpperCase()}${resource.singular.slice(1)} criado.` : 'Alterações salvas.');
            if (state.route === resource.key) {
                await loadItems(resource).catch(showError);
            }
            refreshSummary();
        }
    });
};

const handleItemAction = async (resource, action, id) => {
    const items = state.items[resource.key] || [];
    const index = items.findIndex((item) => item.id === id);
    const item = items[index];

    if (action === 'edit' && item) {
        openEditor(resource, item);
        return;
    }

    if (action === 'delete' && item) {
        if (!window.confirm(`Excluir "${item.summary.title}"? Isso não tem volta.`)) return;
        try {
            await api('DELETE', `/${resource.key}/${encodeURIComponent(id)}`);
            toast('Item excluído.');
            await loadItems(resource);
            refreshSummary();
        } catch (error) {
            showError(error);
        }
        return;
    }

    if ((action === 'up' || action === 'down') && item) {
        const target = action === 'up' ? index - 1 : index + 1;
        if (target < 0 || target >= items.length) return;
        const reordered = [...items];
        [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
        state.items[resource.key] = reordered;
        renderItems(resource);
        try {
            state.items[resource.key] = await api('POST', `/${resource.key}/reorder`, { ids: reordered.map((entry) => entry.id) });
            renderItems(resource);
            $('admin-item-list').querySelector(`[data-id="${CSS.escape(id)}"] [data-action="${action}"]:not([disabled])`)?.focus();
        } catch (error) {
            showError(error);
            await loadItems(resource).catch(() => {});
        }
    }
};

const importDefaults = async (resource, button) => {
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Importando...';
    try {
        const { imported } = await api('POST', `/${resource.key}/import-defaults`);
        toast(`${plural(imported, 'item importado', 'itens importados')}.`);
        await loadItems(resource);
        refreshSummary();
    } catch (error) {
        showError(error);
        button.disabled = false;
    }
};

/* ==================== NAVEGAÇÃO ==================== */

const route = async () => {
    const key = window.location.hash.replace(/^#\/?/, '') || HOME_ROUTE;
    const resource = findResource(key);
    state.route = resource || key === MESSAGES_ROUTE ? key : HOME_ROUTE;

    renderNav();
    setMenuOpen(false);
    closeForm({ force: true });
    window.scrollTo({ top: 0 });

    if (resource) await renderResource(resource);
    else if (state.route === MESSAGES_ROUTE) await renderMessages();
    else await renderDashboard();

    $('admin-content').focus({ preventScroll: true });
};

const initContentEvents = () => {
    $('admin-content').addEventListener('click', (event) => {
        const quick = event.target.closest('[data-quick]');
        if (quick) {
            const resource = findResource(quick.dataset.quick);
            if (resource) openEditor(resource);
            return;
        }

        const filter = event.target.closest('[data-message-filter]');
        if (filter) {
            state.messageFilter = filter.dataset.messageFilter;
            renderMessagesList();
            return;
        }

        const messageAction = event.target.closest('[data-action="toggle-read"], [data-action="delete-message"]');
        if (messageAction) {
            updateMessage(messageAction.closest('[data-id]')?.dataset.id, messageAction.dataset.action);
            return;
        }

        const resource = findResource(state.route);
        const button = event.target.closest('[data-action]');
        if (!resource || !button) return;

        if (button.dataset.action === 'new') openEditor(resource);
        else if (button.dataset.action === 'import') importDefaults(resource, button);
        else handleItemAction(resource, button.dataset.action, button.closest('[data-id]')?.dataset.id);
    });
};

const startPanel = async (username) => {
    state.username = username;
    $('admin-user-name').textContent = username;
    state.resources = await api('GET', '/resources');
    showScreen('panel');
    await route();
};

const boot = async () => {
    initThemeToggle();
    initLogin();
    initForm();
    initContentEvents();

    onUnauthorized(() => {
        if (!$('admin-shell').hidden) showLogin('Sua sessão expirou. Entre de novo para continuar.');
    });

    $('admin-logout').addEventListener('click', logout);
    $('admin-menu-btn').addEventListener('click', () => setMenuOpen(!document.body.classList.contains('admin-menu-open')));
    $('admin-overlay').addEventListener('click', () => setMenuOpen(false));
    window.addEventListener('hashchange', () => {
        if (!$('admin-shell').hidden) route();
    });

    try {
        const session = await api('GET', '/session');
        if (!session.configured) {
            showLogin('O login ainda não foi configurado no servidor: defina ADMIN_USER e ADMIN_PASSWORD_HASH (veja o README).');
            $('admin-login-submit').disabled = true;
            return;
        }
        if (session.authenticated) {
            await startPanel(session.username);
        } else {
            showLogin();
        }
    } catch (error) {
        showLogin('Não foi possível falar com o servidor. Recarregue a página.');
    }
};

boot();
