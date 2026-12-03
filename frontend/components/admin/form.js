import { escapeHtml, safeUrl } from '/components/html.js';
import { compressImage, ACCEPTED_IMAGE_TYPES } from '/components/imageCompress.js';
import { api } from '/components/admin/api.js';

/**
 * Formulário do painel, montado a partir da descrição dos campos que vem de
 * GET /api/admin/resources (backend/admin/resources.js).
 */

const ICON_PATTERN = /^fa-[a-z0-9-]+( fa-[a-z0-9-]+){0,3}$/;

const modal = () => document.getElementById('admin-modal');
const formElement = () => document.getElementById('admin-form');

const state = {
    resource: null,
    item: null,
    upload: '',
    removeUpload: false,
    dirty: false,
    onSaved: null,
    previewTimer: null
};

/* ==================== CAMPOS ==================== */

const fieldId = (name) => `admin-field-${name}`;

const labelHtml = (field) => `
    <label for="${fieldId(field.name)}">
        ${escapeHtml(field.label)}${field.required ? '' : ' <span class="form-optional">(opcional)</span>'}
    </label>`;

const helpHtml = (field) => (field.help ? `<small class="admin-field-help">${escapeHtml(field.help)}</small>` : '');

const attrs = (field) => [
    `id="${fieldId(field.name)}"`,
    `name="${escapeHtml(field.name)}"`,
    field.max ? `maxlength="${Number(field.max)}"` : '',
    field.placeholder ? `placeholder="${escapeHtml(field.placeholder)}"` : '',
    field.required ? 'required' : ''
].filter(Boolean).join(' ');

const MARKDOWN_TOOLS = [
    { action: 'heading', icon: 'fa-solid fa-heading', title: 'Seção (##)' },
    { action: 'bold', icon: 'fa-solid fa-bold', title: 'Negrito' },
    { action: 'italic', icon: 'fa-solid fa-italic', title: 'Itálico' },
    { action: 'link', icon: 'fa-solid fa-link', title: 'Link' },
    { action: 'list', icon: 'fa-solid fa-list-ul', title: 'Lista' },
    { action: 'quote', icon: 'fa-solid fa-quote-left', title: 'Citação' },
    { action: 'code', icon: 'fa-solid fa-code', title: 'Código' },
    { action: 'image', icon: 'fa-regular fa-image', title: 'Imagem por link' }
];

const renderMarkdownField = (field, value) => `
    <div class="form-group form-group-full admin-markdown" data-markdown="${escapeHtml(field.name)}">
        ${labelHtml(field)}
        <div class="admin-markdown-bar">
            <div class="admin-markdown-tabs" role="tablist">
                <button type="button" class="admin-tab is-active" data-md-tab="write" role="tab" aria-selected="true">Escrever</button>
                <button type="button" class="admin-tab" data-md-tab="preview" role="tab" aria-selected="false">Visualizar</button>
            </div>
            <div class="admin-markdown-tools">
                ${MARKDOWN_TOOLS.map((tool) => `
                    <button type="button" class="admin-md-tool" data-md-action="${tool.action}" title="${tool.title}" aria-label="${tool.title}">
                        <i class="${tool.icon}"></i>
                    </button>`).join('')}
            </div>
        </div>
        <textarea class="form-control admin-markdown-input" ${attrs(field)} rows="16" spellcheck="true">${escapeHtml(value)}</textarea>
        <div class="admin-markdown-preview article-body" hidden></div>
        <small class="admin-field-help">
            <code>## Seção</code> · <code>**negrito**</code> · <code>*itálico*</code> · <code>[texto](https://link)</code> ·
            <code>- lista</code> · <code>&gt; citação</code> · <code>\`código\`</code>. As seções (##) viram o sumário do post.
        </small>
    </div>`;

const renderField = (field, values) => {
    const raw = values[field.name];
    const full = field.half ? '' : ' form-group-full';

    switch (field.type) {
        case 'markdown':
            return renderMarkdownField(field, raw ?? '');

        case 'longText':
            return `
                <div class="form-group${full}">
                    ${labelHtml(field)}
                    <textarea class="form-control" ${attrs(field)} rows="${Number(field.rows) || 4}">${escapeHtml(raw ?? '')}</textarea>
                    ${helpHtml(field)}
                </div>`;

        case 'list': {
            const items = Array.isArray(raw) ? raw : [];
            if (field.separator === 'line') {
                return `
                    <div class="form-group${full}">
                        ${labelHtml(field)}
                        <textarea class="form-control" ${attrs({ ...field, max: 0 })} rows="${Number(field.rows) || 4}">${escapeHtml(items.join('\n'))}</textarea>
                        ${helpHtml(field)}
                    </div>`;
            }
            return `
                <div class="form-group${full}">
                    ${labelHtml(field)}
                    <input type="text" class="form-control" ${attrs({ ...field, max: 0 })} value="${escapeHtml(items.join(', '))}">
                    ${helpHtml(field)}
                </div>`;
        }

        case 'bool':
            return `
                <div class="form-group${full}">
                    <span class="form-label">${escapeHtml(field.label)}</span>
                    <label class="admin-switch">
                        <input type="checkbox" id="${fieldId(field.name)}" name="${escapeHtml(field.name)}"${raw ? ' checked' : ''}>
                        <span class="admin-switch-track" aria-hidden="true"></span>
                        <span class="admin-switch-label">${escapeHtml(field.help || field.label)}</span>
                    </label>
                </div>`;

        case 'choice':
            return `
                <div class="form-group${full}">
                    ${labelHtml(field)}
                    <select class="form-control" id="${fieldId(field.name)}" name="${escapeHtml(field.name)}"${field.required ? ' required' : ''}>
                        ${field.required ? '' : '<option value="">— Nenhuma —</option>'}
                        ${(field.options || []).map((option) => `
                            <option value="${escapeHtml(option.value)}"${option.value === raw ? ' selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}
                    </select>
                    ${helpHtml(field)}
                </div>`;

        case 'icon':
            return `
                <div class="form-group${full}">
                    ${labelHtml(field)}
                    <div class="admin-icon-input">
                        <span class="admin-icon-preview" aria-hidden="true"><i class="${ICON_PATTERN.test(raw || '') ? escapeHtml(raw) : 'fa-regular fa-circle'}"></i></span>
                        <input type="text" class="form-control" ${attrs(field)} value="${escapeHtml(raw ?? '')}" autocapitalize="none" spellcheck="false">
                    </div>
                    ${helpHtml(field)}
                </div>`;

        case 'date':
        case 'number':
        case 'url':
        case 'text':
        default: {
            const type = field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text';
            const extra = field.type === 'url' ? ' inputmode="url" autocapitalize="none" spellcheck="false"' : '';
            return `
                <div class="form-group${full}">
                    ${labelHtml(field)}
                    <input type="${type}" class="form-control" ${attrs(field)} value="${escapeHtml(raw ?? '')}"${extra}>
                    ${helpHtml(field)}
                </div>`;
        }
    }
};

const renderUpload = (resource, item) => {
    const upload = resource.upload;
    const current = item?.hasUpload ? safeUrl(item.uploadUrl) : '';

    return `
        <div class="form-group form-group-full">
            <span class="form-label">
                ${escapeHtml(upload.label)}${upload.required ? '' : ' <span class="form-optional">(opcional)</span>'}
            </span>
            <input type="file" id="admin-upload" class="visually-hidden" accept="${ACCEPTED_IMAGE_TYPES.join(',')}">
            <label for="admin-upload" class="cert-dropzone admin-dropzone${current ? ' has-image' : ''}" id="admin-dropzone" style="aspect-ratio: ${escapeHtml(upload.aspect || '16 / 9')};">
                <img id="admin-upload-preview" alt=""${current ? ` src="${current}"` : ' hidden'}>
                <span class="cert-dropzone-hint" id="admin-upload-hint"${current ? ' hidden' : ''}>
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                    <span>Clique ou arraste a imagem aqui</span>
                    <small>JPG, PNG ou WebP</small>
                </span>
            </label>
            <div class="admin-upload-actions">
                ${upload.help ? `<small class="admin-field-help">${escapeHtml(upload.help)}</small>` : '<span></span>'}
                <button type="button" class="btn-link-project btn-link-danger" id="admin-upload-remove"${current && !upload.required ? '' : ' hidden'}>
                    <i class="fa-regular fa-trash-can"></i> Remover imagem
                </button>
            </div>
        </div>`;
};

/* ==================== MONTAGEM ==================== */

const defaultValues = (resource) => Object.fromEntries(resource.fields.map((field) => {
    if (field.type === 'list') return [field.name, []];
    if (field.type === 'bool') return [field.name, field.defaultValue !== false];
    return [field.name, field.defaultValue ?? ''];
}));

const renderForm = (resource, item) => {
    const values = item ? item.values : defaultValues(resource);
    const editable = resource.fields.filter((field) => !field.readOnly);
    const main = editable.filter((field) => field.group !== 'en');
    const english = editable.filter((field) => field.group === 'en');
    const hasEnglish = english.some((field) => {
        const value = values[field.name];
        return Array.isArray(value) ? value.length > 0 : Boolean(value);
    });

    return `
        ${resource.upload ? renderUpload(resource, item) : ''}
        <div class="form-grid">
            ${main.map((field) => renderField(field, values)).join('')}
        </div>
        ${english.length ? `
            <details class="admin-en-group"${hasEnglish ? ' open' : ''}>
                <summary>
                    <i class="fa-solid fa-language"></i> Versão em inglês
                    <span class="form-optional">(opcional: campo vazio usa o texto em português)</span>
                </summary>
                <div class="form-grid">
                    ${english.map((field) => renderField(field, values)).join('')}
                </div>
            </details>` : ''}
        <p class="form-feedback" id="admin-form-feedback" role="alert" hidden></p>
        <div class="form-actions">
            <button type="button" class="btn btn-outline" data-close-modal>Cancelar</button>
            <button type="submit" class="btn btn-solid" id="admin-form-submit">
                <i class="fa-solid fa-check"></i> ${item ? 'Salvar alterações' : `Criar ${escapeHtml(resource.singular)}`}
            </button>
        </div>`;
};

const showFeedback = (message) => {
    const feedback = document.getElementById('admin-form-feedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.hidden = !message;
    if (message) feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};

/* ==================== IMAGEM ==================== */

const setPreview = (src) => {
    const preview = document.getElementById('admin-upload-preview');
    const hint = document.getElementById('admin-upload-hint');
    const dropzone = document.getElementById('admin-dropzone');
    if (!preview || !hint || !dropzone) return;

    if (src) {
        preview.src = src;
        preview.hidden = false;
        hint.hidden = true;
        dropzone.classList.add('has-image');
    } else {
        preview.removeAttribute('src');
        preview.hidden = true;
        hint.hidden = false;
        dropzone.classList.remove('has-image');
    }
};

const handleFile = async (file) => {
    if (!file) return;
    const dropzone = document.getElementById('admin-dropzone');
    dropzone?.classList.add('is-loading');
    showFeedback('');

    try {
        state.upload = await compressImage(file);
        state.removeUpload = false;
        state.dirty = true;
        setPreview(state.upload);
        const remove = document.getElementById('admin-upload-remove');
        if (remove) remove.hidden = Boolean(state.resource.upload.required);
    } catch (error) {
        showFeedback(error.message === 'image_too_large'
            ? 'A imagem é grande demais, mesmo depois de reduzida.'
            : 'Use uma imagem JPG, PNG ou WebP.');
    } finally {
        dropzone?.classList.remove('is-loading');
    }
};

const bindUpload = () => {
    const input = document.getElementById('admin-upload');
    const dropzone = document.getElementById('admin-dropzone');
    if (!input || !dropzone) return;

    input.addEventListener('change', () => {
        handleFile(input.files?.[0]);
        input.value = '';
    });

    ['dragenter', 'dragover'].forEach((type) => dropzone.addEventListener(type, (event) => {
        event.preventDefault();
        dropzone.classList.add('is-dragging');
    }));
    ['dragleave', 'drop'].forEach((type) => dropzone.addEventListener(type, () => dropzone.classList.remove('is-dragging')));
    dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        handleFile(event.dataTransfer?.files?.[0]);
    });

    document.getElementById('admin-upload-remove')?.addEventListener('click', (event) => {
        state.upload = '';
        state.removeUpload = Boolean(state.item?.hasUpload);
        state.dirty = true;
        setPreview('');
        event.currentTarget.hidden = true;
    });
};

/* ==================== EDITOR DE MARKDOWN ==================== */

const insertAround = (textarea, before, after = '', placeholder = '') => {
    const { selectionStart: start, selectionEnd: end, value } = textarea;
    const selected = value.slice(start, end) || placeholder;
    textarea.setRangeText(`${before}${selected}${after}`, start, end, 'end');
    if (!value.slice(start, end) && placeholder) {
        textarea.setSelectionRange(start + before.length, start + before.length + placeholder.length);
    }
    textarea.focus();
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
};

const prefixLines = (textarea, prefix) => {
    const { selectionStart: start, selectionEnd: end, value } = textarea;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const block = value.slice(lineStart, end) || '';
    const prefixed = block.split('\n').map((line) => `${prefix}${line}`).join('\n');
    textarea.setRangeText(prefixed, lineStart, end, 'end');
    textarea.focus();
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
};

const MARKDOWN_ACTIONS = {
    heading: (textarea) => prefixLines(textarea, '## '),
    bold: (textarea) => insertAround(textarea, '**', '**', 'texto em negrito'),
    italic: (textarea) => insertAround(textarea, '*', '*', 'texto em itálico'),
    link: (textarea) => insertAround(textarea, '[', '](https://)', 'texto do link'),
    list: (textarea) => prefixLines(textarea, '- '),
    quote: (textarea) => prefixLines(textarea, '> '),
    code: (textarea) => (textarea.value.slice(textarea.selectionStart, textarea.selectionEnd).includes('\n')
        ? insertAround(textarea, '```\n', '\n```')
        : insertAround(textarea, '`', '`', 'código')),
    image: (textarea) => insertAround(textarea, '![', '](https://)', 'legenda da imagem')
};

const renderPreview = async (container) => {
    const textarea = container.querySelector('textarea');
    const preview = container.querySelector('.admin-markdown-preview');
    if (!textarea.value.trim()) {
        preview.innerHTML = '<p class="admin-empty-text">Nada para mostrar ainda.</p>';
        return;
    }

    preview.innerHTML = '<p class="admin-empty-text"><i class="fa-solid fa-spinner fa-spin"></i> Gerando a pré-visualização...</p>';
    try {
        const { html, readMinutes } = await api('POST', '/posts/preview', { content: textarea.value });
        // O HTML vem do renderizador do servidor, que escapa todo o texto.
        preview.innerHTML = `<p class="admin-preview-meta"><i class="fa-regular fa-clock"></i> ${readMinutes} min de leitura</p>${html}`;
    } catch (error) {
        preview.innerHTML = `<p class="admin-empty-text">${escapeHtml(error.message)}</p>`;
    }
};

const bindMarkdown = () => {
    document.querySelectorAll('#admin-form [data-markdown]').forEach((container) => {
        const textarea = container.querySelector('textarea');
        const preview = container.querySelector('.admin-markdown-preview');
        const tools = container.querySelector('.admin-markdown-tools');

        container.querySelectorAll('[data-md-tab]').forEach((tab) => tab.addEventListener('click', () => {
            const showPreview = tab.dataset.mdTab === 'preview';
            container.querySelectorAll('[data-md-tab]').forEach((other) => {
                other.classList.toggle('is-active', other === tab);
                other.setAttribute('aria-selected', String(other === tab));
            });
            textarea.hidden = showPreview;
            preview.hidden = !showPreview;
            tools.classList.toggle('is-disabled', showPreview);
            if (showPreview) renderPreview(container);
        }));

        container.querySelectorAll('[data-md-action]').forEach((button) => button.addEventListener('click', () => {
            if (textarea.hidden) return;
            MARKDOWN_ACTIONS[button.dataset.mdAction]?.(textarea);
        }));

        // Atalhos de teclado comuns de editor.
        textarea.addEventListener('keydown', (event) => {
            if (!(event.ctrlKey || event.metaKey)) return;
            const action = { b: 'bold', i: 'italic', k: 'link' }[event.key.toLowerCase()];
            if (action) {
                event.preventDefault();
                MARKDOWN_ACTIONS[action](textarea);
            }
        });
    });
};

/* ==================== ENVIO ==================== */

const collectValues = () => {
    const form = formElement();
    const values = {};

    state.resource.fields.forEach((field) => {
        if (field.readOnly) return;
        const element = form.elements[field.name];
        if (!element) return;
        values[field.name] = field.type === 'bool' ? element.checked : element.value;
    });

    if (state.upload) values.upload = state.upload;
    if (state.removeUpload) values.removeUpload = true;
    return values;
};

const findMissing = (values) => state.resource.fields.find((field) => field.required && !field.readOnly
    && !String(values[field.name] ?? '').trim());

const submit = async (event) => {
    event.preventDefault();
    const values = collectValues();

    const missing = findMissing(values);
    if (missing) {
        showFeedback(`Preencha o campo "${missing.label}".`);
        document.getElementById(fieldId(missing.name))?.focus();
        return;
    }
    if (!state.item && state.resource.upload?.required && !state.upload) {
        showFeedback(`Envie a ${state.resource.upload.label.toLowerCase()}.`);
        return;
    }

    const button = document.getElementById('admin-form-submit');
    const label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';
    showFeedback('');

    try {
        const saved = state.item
            ? await api('PUT', `/${state.resource.key}/${state.item.id}`, values)
            : await api('POST', `/${state.resource.key}`, values);
        state.dirty = false;
        closeForm({ force: true });
        state.onSaved?.(saved, { created: !state.item });
    } catch (error) {
        if (error.status !== 401) showFeedback(error.message);
    } finally {
        button.disabled = false;
        button.innerHTML = label;
    }
};

/* ==================== ABRIR / FECHAR ==================== */

export const closeForm = ({ force = false } = {}) => {
    const dialog = modal();
    if (!dialog?.open) return true;
    if (!force && state.dirty && !window.confirm('Descartar as alterações que ainda não foram salvas?')) {
        return false;
    }
    state.dirty = false;
    dialog.close();
    return true;
};

export const openForm = ({ resource, item = null, onSaved }) => {
    const dialog = modal();
    const form = formElement();
    Object.assign(state, { resource, item, upload: '', removeUpload: false, dirty: false, onSaved });

    dialog.classList.toggle('admin-modal-wide', Boolean(resource.wide));
    document.getElementById('admin-modal-title').textContent = item
        ? `Editar ${resource.singular}`
        : `Novo ${resource.singular}`;
    form.innerHTML = renderForm(resource, item);

    bindUpload();
    bindMarkdown();

    dialog.showModal();
    document.body.classList.add('modal-open');
    form.querySelector('input:not([type="file"]):not([type="checkbox"]), textarea, select')?.focus();
};

export const initForm = () => {
    const dialog = modal();
    const form = formElement();

    form.addEventListener('submit', submit);
    form.addEventListener('input', (event) => {
        state.dirty = true;
        const iconInput = event.target.closest('.admin-icon-input input');
        if (iconInput) {
            const icon = iconInput.parentElement.querySelector('.admin-icon-preview i');
            const value = iconInput.value.trim().toLowerCase();
            icon.className = ICON_PATTERN.test(value) ? value : 'fa-regular fa-circle';
        }
    });

    dialog.addEventListener('click', (event) => {
        if (event.target === dialog || event.target.closest('[data-close-modal]')) {
            closeForm();
        }
    });
    // Esc: pergunta antes de descartar o que foi digitado.
    dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeForm();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
};
