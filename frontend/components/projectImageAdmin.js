import { t } from '/components/i18n.js';
import { apiClient } from '/services/apiClient.js';
import { isAdmin, getAdminKey, focusAdminKey, authHeaders } from '/components/adminMode.js';
import { compressImage, ACCEPTED_IMAGE_TYPES } from '/components/imageCompress.js';

/**
 * No modo administrador, cada card com data-image-endpoint (projetos da home e
 * da página de projetos vindos do banco) ganha botões para trocar a capa ou
 * voltar para a imagem padrão.
 */

const toApiPath = (endpoint) => endpoint.replace(/^\/api/, '');

const describeError = (error) => {
    if (error.message === 'image_too_large' || error.status === 413) return t('cert_err_image_large', 'A imagem é grande demais.');
    if (error.message === 'invalid_image') return t('cert_err_image_invalid', 'Use uma imagem JPG, PNG ou WebP.');
    if (error.status === 401) return t('cert_err_auth', 'Chave de administrador inválida.');
    if (error.status === 503) return t('cert_err_disabled', 'O cadastro está desativado.');
    if (error.status === 400 || error.status === 404 || error.status === 429) return error.message;
    return t('cert_err_generic', 'Não foi possível salvar. Tente novamente.');
};

// Sem imagem, a página de projetos mostra o mockup de terminal no lugar da capa.
const findCover = (card) => card.querySelector('.project-cover') || card.querySelector('.terminal-mockup');

const setCoverImage = (card, url) => {
    let cover = findCover(card);
    if (!cover) return;

    if (url && cover.classList.contains('terminal-mockup')) {
        const newCover = document.createElement('div');
        newCover.className = 'project-cover';
        const controls = cover.querySelector('.cover-admin');
        if (controls) newCover.append(controls);
        cover.replaceWith(newCover);
        cover = newCover;
    }

    let image = cover.querySelector('img');
    if (!url) {
        image?.remove();
        return;
    }
    if (!image) {
        image = document.createElement('img');
        image.alt = card.querySelector('h3')?.textContent?.trim() || '';
        cover.prepend(image);
        cover.querySelector('.project-cover-placeholder')?.remove();
    }
    image.src = url;
};

const setBusy = (card, busy) => card.querySelector('.cover-admin')?.classList.toggle('is-busy', busy);

const ensureKey = () => {
    if (getAdminKey()) return true;
    alert(t('cert_err_key', 'Informe a chave de administrador.'));
    focusAdminKey();
    return false;
};

const renderControls = (card) => {
    const cover = findCover(card);
    if (!cover || cover.querySelector('.cover-admin')) return;

    const hasUpload = card.dataset.hasUpload === 'true';
    cover.insertAdjacentHTML('beforeend', `
        <div class="cover-admin">
            <button type="button" class="cover-admin-btn" data-cover-action="upload">
                <i class="fa-solid fa-image"></i> <span data-i18n="proj_cover_change">${t('proj_cover_change', 'Trocar imagem')}</span>
            </button>
            <button type="button" class="cover-admin-btn cover-admin-btn-ghost" data-cover-action="reset"${hasUpload ? '' : ' hidden'}>
                <i class="fa-solid fa-rotate-left"></i> <span data-i18n="proj_cover_reset">${t('proj_cover_reset', 'Restaurar')}</span>
            </button>
            <input type="file" class="visually-hidden" accept="${ACCEPTED_IMAGE_TYPES.join(',')}" tabindex="-1">
        </div>`);
};

const uploadCover = async (card, file) => {
    if (!file || !ensureKey()) return;

    setBusy(card, true);
    try {
        const image = await compressImage(file);
        const result = await apiClient.put(toApiPath(card.dataset.imageEndpoint), { image }, authHeaders());
        setCoverImage(card, result.image);
        card.dataset.hasUpload = 'true';
        card.querySelector('[data-cover-action="reset"]').hidden = false;
    } catch (error) {
        alert(describeError(error));
    } finally {
        setBusy(card, false);
    }
};

const resetCover = async (card) => {
    if (!ensureKey() || !window.confirm(t('proj_cover_reset_confirm', 'Remover a imagem enviada e voltar para a capa padrão?'))) return;

    setBusy(card, true);
    try {
        const result = await apiClient.delete(toApiPath(card.dataset.imageEndpoint), authHeaders());
        setCoverImage(card, result.image);
        card.dataset.hasUpload = 'false';
        card.querySelector('[data-cover-action="reset"]').hidden = true;
    } catch (error) {
        alert(describeError(error));
    } finally {
        setBusy(card, false);
    }
};

let listenersReady = false;

/** Chame de novo sempre que cards forem renderizados (a página de projetos monta os seus via API). */
export const enhanceProjectCovers = (root = document) => {
    if (!isAdmin()) return;

    root.querySelectorAll('[data-image-endpoint]').forEach(renderControls);

    if (listenersReady) return;
    listenersReady = true;

    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-cover-action]');
        if (!button) return;

        event.preventDefault();
        const card = button.closest('[data-image-endpoint]');
        if (!card) return;

        if (button.dataset.coverAction === 'upload') {
            // Pede a chave antes de abrir o seletor, e não depois de escolher o arquivo.
            if (ensureKey()) card.querySelector('.cover-admin input[type="file"]')?.click();
        } else {
            resetCover(card);
        }
    });

    document.addEventListener('change', (event) => {
        const input = event.target.closest('.cover-admin input[type="file"]');
        if (!input) return;

        const card = input.closest('[data-image-endpoint]');
        uploadCover(card, input.files?.[0]);
        input.value = '';
    });
};
