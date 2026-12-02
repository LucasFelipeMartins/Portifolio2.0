import { getLanguage, t } from '/components/i18n.js';
import { escapeHtml, safeUrl } from '/components/html.js';
import { certificatesService } from '/services/certificatesService.js';

const ADMIN_FLAG_KEY = 'certAdmin';
const ADMIN_KEY_KEY = 'certAdminKey';

// A imagem é reduzida no navegador antes do envio: certificados costumam vir
// como fotos ou exportações enormes, e o corpo da requisição tem teto na Vercel.
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const MAX_DIMENSION = 2000;
const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const state = {
    certificates: [],
    activeSubject: 'all',
    isAdmin: false,
    imageDataUrl: ''
};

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
            /* sessionStorage indisponível: a chave vale só enquanto a página estiver aberta */
        }
    }
};

/** A data vem como AAAA-MM-DD; formatar em UTC evita que ela volte um dia. */
const formatDate = (isoDate) => {
    if (!isoDate) return '';
    const date = new Date(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return isoDate;

    return new Intl.DateTimeFormat(getLanguage() === 'en' ? 'en-US' : 'pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
};

const normalizeSubject = (subject) => String(subject || '').trim().toLocaleLowerCase('pt-BR');

const getAdminKey = () => document.getElementById('cert-admin-key')?.value.trim() || '';

/* ==================== RENDERIZAÇÃO ==================== */

const renderState = (grid, icon, message) => {
    grid.innerHTML = `
        <div class="cert-state">
            <i class="${icon}"></i>
            <p>${escapeHtml(message)}</p>
        </div>`;
};

const buildCard = (certificate) => {
    const imageUrl = safeUrl(certificate.imageUrl);
    const code = certificate.code
        ? `<div class="cert-code">
                <span class="cert-code-label" data-i18n="cert_code">${escapeHtml(t('cert_code', 'Código'))}</span>
                <code>${escapeHtml(certificate.code)}</code>
                <button type="button" class="cert-copy" data-copy="${escapeHtml(certificate.code)}" title="${escapeHtml(t('cert_copy', 'Copiar código'))}" data-i18n-title="cert_copy">
                    <i class="fa-regular fa-copy"></i>
                </button>
            </div>`
        : '';
    const verifyUrl = safeUrl(certificate.url);
    const verifyLink = verifyUrl
        ? `<a href="${verifyUrl}" class="btn-link-project" target="_blank" rel="noopener noreferrer">
                <span data-i18n="cert_verify">${escapeHtml(t('cert_verify', 'Verificar autenticidade'))}</span> <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>`
        : '';
    const deleteButton = state.isAdmin
        ? `<button type="button" class="btn-link-project btn-link-danger" data-delete="${escapeHtml(certificate.id)}">
                <i class="fa-regular fa-trash-can"></i> <span data-i18n="cert_delete">${escapeHtml(t('cert_delete', 'Remover'))}</span>
            </button>`
        : '';

    return `
        <article class="cert-card card-animated" data-subject="${escapeHtml(normalizeSubject(certificate.subject))}">
            <button type="button" class="cert-cover" data-open="${escapeHtml(certificate.id)}" aria-label="${escapeHtml(`${t('cert_view', 'Ver certificado')}: ${certificate.title}`)}">
                ${imageUrl ? `<img src="${imageUrl}" alt="${escapeHtml(certificate.title)}" loading="lazy">` : ''}
                <span class="cert-cover-zoom" aria-hidden="true"><i class="fa-solid fa-magnifying-glass-plus"></i></span>
            </button>
            <div class="cert-body">
                <span class="tag cert-subject">${escapeHtml(certificate.subject)}</span>
                <h3 class="cert-title">${escapeHtml(certificate.title)}</h3>
                <ul class="cert-meta">
                    <li><i class="fa-solid fa-building-columns" aria-hidden="true"></i> ${escapeHtml(certificate.issuer)}</li>
                    <li><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${escapeHtml(formatDate(certificate.issuedAt))}</li>
                </ul>
                ${code}
                ${verifyLink || deleteButton ? `<div class="project-links">${verifyLink}${deleteButton}</div>` : ''}
            </div>
        </article>`;
};

/** Os filtros saem dos próprios dados: um botão por tipo de certificado. */
const renderFilters = () => {
    const section = document.getElementById('cert-filters');
    const pills = document.getElementById('cert-filter-pills');
    if (!section || !pills) return;

    const subjects = new Map();
    state.certificates.forEach((certificate) => {
        const key = normalizeSubject(certificate.subject);
        if (key && !subjects.has(key)) subjects.set(key, certificate.subject.trim());
    });

    if (!subjects.has(state.activeSubject)) {
        state.activeSubject = 'all';
    }

    // Com um tipo só, filtrar não ajuda em nada.
    section.hidden = subjects.size < 2;
    if (section.hidden) {
        pills.innerHTML = '';
        return;
    }

    const pill = (value, label, i18nKey) => `
        <button type="button" class="filter-pill${state.activeSubject === value ? ' active' : ''}" data-filter="${escapeHtml(value)}"${i18nKey ? ` data-i18n="${i18nKey}"` : ''}>${escapeHtml(label)}</button>`;

    pills.innerHTML = pill('all', t('cert_all', 'Todos'), 'cert_all')
        + [...subjects].map(([value, label]) => pill(value, label)).join('');
};

const renderSubjectSuggestions = () => {
    const datalist = document.getElementById('cert-subject-options');
    if (!datalist) return;

    const suggestions = new Set(t('cert_suggestions', '').split('|').filter(Boolean));
    state.certificates.forEach((certificate) => suggestions.add(certificate.subject.trim()));

    datalist.innerHTML = [...suggestions].map((value) => `<option value="${escapeHtml(value)}"></option>`).join('');
};

const renderGrid = () => {
    const grid = document.getElementById('cert-grid');
    if (!grid) return;

    if (!state.certificates.length) {
        renderState(grid, 'fa-regular fa-folder-open fa-2x', t('cert_empty', 'Nenhum certificado cadastrado ainda.'));
        return;
    }

    const visible = state.certificates.filter((certificate) => state.activeSubject === 'all'
        || normalizeSubject(certificate.subject) === state.activeSubject);

    grid.innerHTML = visible.map(buildCard).join('');
};

const renderAll = () => {
    renderFilters();
    renderGrid();
    renderSubjectSuggestions();
};

const loadCertificates = async () => {
    const grid = document.getElementById('cert-grid');
    if (!grid) return;

    try {
        const certificates = await certificatesService.fetchAll();
        state.certificates = Array.isArray(certificates) ? certificates : [];
        renderAll();
    } catch (error) {
        console.error('Erro ao carregar certificados:', error);
        renderState(grid, 'fa-solid fa-triangle-exclamation fa-2x', t('cert_error', 'Não foi possível carregar os certificados.'));
    }
};

/* ==================== VISUALIZAÇÃO ==================== */

const openDialog = (dialog) => {
    if (typeof dialog.showModal === 'function') {
        dialog.showModal();
    } else {
        dialog.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
};

const closeDialog = (dialog) => {
    if (typeof dialog.close === 'function') {
        dialog.close();
    } else {
        dialog.removeAttribute('open');
    }
};

const openViewer = (id) => {
    const certificate = state.certificates.find((item) => item.id === id);
    const viewer = document.getElementById('cert-viewer');
    if (!certificate || !viewer) return;

    const image = viewer.querySelector('#cert-viewer-img');
    image.src = safeUrl(certificate.imageUrl) ? certificate.imageUrl : '';
    image.alt = certificate.title;

    viewer.querySelector('#cert-viewer-title').textContent = certificate.title;
    viewer.querySelector('#cert-viewer-subject').textContent = certificate.subject;
    viewer.querySelector('#cert-viewer-issuer').textContent = certificate.issuer;
    viewer.querySelector('#cert-viewer-date').textContent = formatDate(certificate.issuedAt);

    const codeRow = viewer.querySelector('#cert-viewer-code-row');
    codeRow.hidden = !certificate.code;
    viewer.querySelector('#cert-viewer-code').textContent = certificate.code || '';
    viewer.querySelector('#cert-viewer-copy').dataset.copy = certificate.code || '';

    const link = viewer.querySelector('#cert-viewer-link');
    const verifyUrl = safeUrl(certificate.url) ? certificate.url : '';
    link.hidden = !verifyUrl;
    link.href = verifyUrl || '#';

    openDialog(viewer);
};

const copyCode = async (button) => {
    const code = button.dataset.copy;
    if (!code) return;

    try {
        await navigator.clipboard.writeText(code);
    } catch (error) {
        return;
    }

    const icon = button.querySelector('i');
    button.classList.add('copied');
    button.setAttribute('title', t('cert_copied', 'Código copiado!'));
    icon?.classList.replace('fa-copy', 'fa-check');
    icon?.classList.replace('fa-regular', 'fa-solid');

    setTimeout(() => {
        button.classList.remove('copied');
        button.setAttribute('title', t('cert_copy', 'Copiar código'));
        icon?.classList.replace('fa-check', 'fa-copy');
        icon?.classList.replace('fa-solid', 'fa-regular');
    }, 1600);
};

/* ==================== CADASTRO (ADMIN) ==================== */

const loadImage = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
    };
    image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('invalid_image'));
    };
    image.src = url;
});

const canvasToBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('invalid_image'));
    reader.readAsDataURL(blob);
});

/** Reduz para no máximo 2000 px e comprime em WebP (ou JPEG, se o navegador não gerar WebP). */
const compressImage = async (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) throw new Error('invalid_image');
    if (file.size > MAX_SOURCE_BYTES) throw new Error('image_too_large');

    const image = await loadImage(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const context = canvas.getContext('2d');
    // PNG com transparência ficaria com fundo preto em JPEG.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.88, 0.78, 0.65, 0.5]) {
        let blob = await canvasToBlob(canvas, 'image/webp', quality);
        if (!blob || blob.type !== 'image/webp') {
            blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        }
        if (blob && blob.size <= MAX_UPLOAD_BYTES) {
            return blobToDataUrl(blob);
        }
    }

    throw new Error('image_too_large');
};

const showFeedback = (message, type = 'error') => {
    const feedback = document.getElementById('cert-form-feedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.dataset.type = type;
    feedback.hidden = !message;
};

const resetImagePreview = () => {
    state.imageDataUrl = '';
    const preview = document.getElementById('cert-image-preview');
    const hint = document.getElementById('cert-dropzone-hint');
    const dropzone = document.getElementById('cert-dropzone');
    if (preview) {
        preview.hidden = true;
        preview.removeAttribute('src');
    }
    if (hint) hint.hidden = false;
    dropzone?.classList.remove('has-image', 'is-loading');
};

const handleImageFile = async (file) => {
    if (!file) return;

    const preview = document.getElementById('cert-image-preview');
    const hint = document.getElementById('cert-dropzone-hint');
    const dropzone = document.getElementById('cert-dropzone');

    showFeedback('');
    dropzone?.classList.add('is-loading');

    try {
        state.imageDataUrl = await compressImage(file);
        preview.src = state.imageDataUrl;
        preview.hidden = false;
        hint.hidden = true;
        dropzone?.classList.add('has-image');
    } catch (error) {
        resetImagePreview();
        showFeedback(error.message === 'image_too_large'
            ? t('cert_err_image_large', 'A imagem é grande demais.')
            : t('cert_err_image_invalid', 'Use uma imagem JPG, PNG ou WebP.'));
    } finally {
        dropzone?.classList.remove('is-loading');
    }
};

const describeApiError = (error) => {
    if (error.status === 401) return t('cert_err_auth', 'Chave de administrador inválida.');
    if (error.status === 503) return t('cert_err_disabled', 'O cadastro está desativado.');
    if (error.status === 413) return t('cert_err_image_large', 'A imagem é grande demais.');
    if (error.status === 400 || error.status === 429) return error.message;
    return t('cert_err_generic', 'Não foi possível salvar. Tente novamente.');
};

const isHttpUrl = (value) => {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch (error) {
        return false;
    }
};

const initForm = () => {
    const form = document.getElementById('cert-form');
    const modal = document.getElementById('cert-form-modal');
    const fileInput = document.getElementById('cert-image');
    const dropzone = document.getElementById('cert-dropzone');
    const submitButton = document.getElementById('cert-form-submit');
    if (!form || !modal || !fileInput || !dropzone || !submitButton) return;

    document.getElementById('cert-add-btn')?.addEventListener('click', () => {
        form.reset();
        resetImagePreview();
        showFeedback('');
        openDialog(modal);
    });

    const dateInput = document.getElementById('cert-date');
    if (dateInput) {
        dateInput.max = new Date().toISOString().slice(0, 10);
    }

    fileInput.addEventListener('change', () => handleImageFile(fileInput.files?.[0]));

    ['dragenter', 'dragover'].forEach((type) => dropzone.addEventListener(type, (event) => {
        event.preventDefault();
        dropzone.classList.add('is-dragging');
    }));
    ['dragleave', 'drop'].forEach((type) => dropzone.addEventListener(type, () => dropzone.classList.remove('is-dragging')));
    dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        handleImageFile(event.dataTransfer?.files?.[0]);
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const value = (name) => form.elements[name]?.value.trim() || '';
        const payload = {
            title: value('title'),
            subject: value('subject'),
            issuer: value('issuer'),
            issuedAt: value('issuedAt'),
            code: value('code'),
            url: value('url'),
            image: state.imageDataUrl
        };

        const adminKey = getAdminKey();
        if (!adminKey) return showFeedback(t('cert_err_key', 'Informe a chave de administrador.'));
        if (!payload.image) return showFeedback(t('cert_err_image_required', 'Escolha a imagem do certificado.'));
        if (!payload.title || !payload.subject || !payload.issuer || !payload.issuedAt) {
            return showFeedback(t('cert_err_required', 'Preencha os campos obrigatórios.'));
        }
        if (payload.url && !isHttpUrl(payload.url)) return showFeedback(t('cert_err_url', 'Link inválido.'));

        const originalLabel = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${escapeHtml(t('cert_form_saving', 'Salvando...'))}`;
        showFeedback('');

        try {
            await certificatesService.create(payload, adminKey);
            closeDialog(modal);
            form.reset();
            resetImagePreview();
            await loadCertificates();
        } catch (error) {
            showFeedback(describeApiError(error));
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalLabel;
        }
    });
};

const deleteCertificate = async (id) => {
    const certificate = state.certificates.find((item) => item.id === id);
    if (!certificate) return;

    const adminKey = getAdminKey();
    if (!adminKey) {
        alert(t('cert_err_key', 'Informe a chave de administrador.'));
        document.getElementById('cert-admin-key')?.focus();
        return;
    }

    const question = t('cert_delete_confirm', 'Remover o certificado "{title}"?').replace('{title}', certificate.title);
    if (!window.confirm(question)) return;

    try {
        await certificatesService.remove(id, adminKey);
        await loadCertificates();
    } catch (error) {
        alert(describeApiError(error));
    }
};

const initAdminMode = () => {
    const bar = document.getElementById('cert-admin-bar');
    const keyInput = document.getElementById('cert-admin-key');
    if (!bar || !keyInput) return;

    // ?admin na URL liga o modo e ele continua ligado nesta aba até "Sair".
    const params = new URLSearchParams(window.location.search);
    if (params.has('admin')) {
        session.set(ADMIN_FLAG_KEY, '1');
    }

    state.isAdmin = session.get(ADMIN_FLAG_KEY) === '1';
    bar.hidden = !state.isAdmin;
    if (!state.isAdmin) return;

    keyInput.value = session.get(ADMIN_KEY_KEY);
    keyInput.addEventListener('input', () => session.set(ADMIN_KEY_KEY, keyInput.value.trim()));

    document.getElementById('cert-admin-exit')?.addEventListener('click', () => {
        session.set(ADMIN_FLAG_KEY, '');
        session.set(ADMIN_KEY_KEY, '');
        const url = new URL(window.location.href);
        url.searchParams.delete('admin');
        window.location.replace(url.toString());
    });

    initForm();
};

/* ==================== EVENTOS ==================== */

const initInteractions = () => {
    const page = document.querySelector('.page-certificados');
    if (!page) return;

    page.addEventListener('click', (event) => {
        const filter = event.target.closest('#cert-filter-pills .filter-pill');
        if (filter) {
            state.activeSubject = filter.dataset.filter || 'all';
            renderFilters();
            renderGrid();
            return;
        }

        const copy = event.target.closest('.cert-copy');
        if (copy) {
            copyCode(copy);
            return;
        }

        const remove = event.target.closest('[data-delete]');
        if (remove) {
            deleteCertificate(remove.dataset.delete);
            return;
        }

        const open = event.target.closest('[data-open]');
        if (open) openViewer(open.dataset.open);
    });

    document.querySelectorAll('dialog.modal').forEach((dialog) => {
        dialog.addEventListener('click', (event) => {
            // Clique fora da caixa (no fundo escurecido) também fecha.
            if (event.target === dialog || event.target.closest('[data-close-modal]')) {
                closeDialog(dialog);
            }
        });
        dialog.addEventListener('close', () => {
            if (!document.querySelector('dialog.modal[open]')) {
                document.body.classList.remove('modal-open');
            }
        });
    });

    document.getElementById('cert-viewer-copy')?.addEventListener('click', (event) => copyCode(event.currentTarget));

    // Datas e rótulos dos cards são montados aqui, então se refazem na troca de idioma.
    document.addEventListener('languagechange', renderAll);
};

export const initCertificatesPage = () => {
    if (!document.getElementById('cert-grid')) return;

    initAdminMode();
    initInteractions();
    loadCertificates();
};
