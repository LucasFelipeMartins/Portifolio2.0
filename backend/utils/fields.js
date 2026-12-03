const { createError } = require('./imageUpload');

/**
 * Campos dos formulários do painel /admin. Cada coleção descreve os seus em
 * backend/admin/resources.js; daqui saem duas coisas:
 *   - a validação do que chega na API (parseFields);
 *   - a descrição que o painel usa para montar o formulário (describeFields).
 *
 * O texto não tem HTML removido: tudo o que vem do banco é escapado na hora de
 * mostrar (Mustache, escapeHtml no navegador e o renderizador de markdown).
 */

const collapse = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

const normalizeMultiline = (value) => String(value ?? '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();

const isTextLike = (value) => typeof value === 'string' || typeof value === 'number';

/** Aceita AAAA-MM-DD (o formato do <input type="date">). */
const parseDate = (value, def) => {
    const text = collapse(value);
    if (!text) return '';

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    const [year, month, day] = match ? match.slice(1).map(Number) : [];
    const date = match ? new Date(Date.UTC(year, month - 1, day)) : null;
    const isRealDate = date && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

    if (!isRealDate || year < 1950) {
        throw createError(`${def.label}: data inválida.`);
    }
    if (def.notFuture && date.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
        throw createError(`${def.label}: a data não pode estar no futuro.`);
    }
    return date;
};

const parseUrl = (value, def) => {
    const text = isTextLike(value) ? collapse(value).slice(0, 500) : '';
    if (!text) return '';

    if (def.allowPath && text.startsWith('/') && !text.startsWith('//')) {
        return text;
    }

    try {
        const url = new URL(text);
        if (url.protocol === 'https:' || url.protocol === 'http:') {
            return url.toString();
        }
    } catch (error) {
        /* cai no erro abaixo */
    }

    throw createError(def.allowPath
        ? `${def.label}: use um link começando com https:// ou um caminho como /assets/img/...`
        : `${def.label}: use um link começando com https://.`);
};

const parseList = (value, def) => {
    const separator = def.separator === 'line' ? /\n/ : /[,\n]/;
    const items = Array.isArray(value) ? value : (typeof value === 'string' ? value.split(separator) : []);
    return items
        .map((item) => (isTextLike(item) ? collapse(item).slice(0, def.itemMax ?? 60) : ''))
        .filter(Boolean)
        .slice(0, def.maxItems ?? 20);
};

const PARSERS = {
    text: (value, def) => (isTextLike(value) ? collapse(value).slice(0, def.max ?? 200) : ''),
    longText: (value, def) => (isTextLike(value) ? normalizeMultiline(value).slice(0, def.max ?? 2000) : ''),
    markdown: (value, def) => (isTextLike(value) ? normalizeMultiline(value).slice(0, def.max ?? 60000) : ''),
    url: parseUrl,
    list: parseList,
    date: parseDate,
    number: (value, def) => {
        if (value === '' || value === null || value === undefined) return '';
        const number = Number(value);
        if (!Number.isFinite(number)) {
            throw createError(`${def.label}: informe um número.`);
        }
        return Math.round(number);
    },
    bool: (value) => value === true || value === 'true' || value === 'on' || value === 1 || value === '1',
    choice: (value, def) => {
        const text = isTextLike(value) ? collapse(value) : '';
        if (!text) return '';
        if (!def.options.some((option) => option.value === text)) {
            throw createError(`${def.label}: opção inválida.`);
        }
        return text;
    },
    // Classe do Font Awesome, como "fa-solid fa-briefcase". Só letras, números
    // e hífens: o valor vai para um atributo class.
    icon: (value, def) => {
        const text = isTextLike(value) ? collapse(value).toLowerCase() : '';
        if (!text) return '';
        if (!/^fa-[a-z0-9-]+( fa-[a-z0-9-]+){0,3}$/.test(text)) {
            throw createError(`${def.label}: use uma classe do Font Awesome, como "fa-solid fa-briefcase".`);
        }
        return text;
    }
};

const isEmpty = (value) => value === '' || value === null || value === undefined
    || (Array.isArray(value) && value.length === 0);

/**
 * Valida o corpo inteiro do formulário. Campos vazios viram $unset na edição
 * (e somem do documento); obrigatórios vazios são erro 400.
 */
const parseFields = (fields, body = {}) => {
    const set = {};
    const unset = {};

    Object.entries(fields).forEach(([name, def]) => {
        if (def.readOnly) return;

        const value = PARSERS[def.type](body[name], def);
        if (def.type === 'bool') {
            set[name] = value;
        } else if (isEmpty(value)) {
            if (def.required) {
                throw createError(`Preencha o campo "${def.label}".`);
            }
            unset[name] = 1;
        } else {
            set[name] = value;
        }
    });

    return { set, unset };
};

/** O que o painel precisa saber de cada campo para montar o formulário. */
const describeFields = (fields) => Object.entries(fields).map(([name, def]) => ({
    name,
    type: def.type,
    label: def.label,
    required: Boolean(def.required),
    max: def.max,
    placeholder: def.placeholder || '',
    help: def.help || '',
    options: def.options,
    separator: def.separator,
    rows: def.rows,
    group: def.group || 'main',
    half: Boolean(def.half),
    readOnly: Boolean(def.readOnly),
    defaultValue: def.defaultValue
}));

const field = (type) => (label, options = {}) => ({ type, label, ...options });

module.exports = {
    parseFields,
    describeFields,
    text: field('text'),
    longText: field('longText'),
    markdown: field('markdown'),
    url: field('url'),
    list: field('list'),
    date: field('date'),
    number: field('number'),
    bool: field('bool'),
    choice: field('choice'),
    icon: field('icon')
};
