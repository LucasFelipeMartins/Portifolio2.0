/**
 * Markdown simples dos posts do blog, convertido em HTML no servidor.
 *
 * Seguro por construção: todo o texto é escapado e só estas marcações viram
 * HTML. Nenhuma tag digitada no texto chega à página.
 *
 *   ## Título de seção   ### Subtítulo        (entram no sumário: só as ##)
 *   **negrito**  *itálico*  ~~riscado~~  `código`
 *   [texto](https://link)   ![legenda](https://imagem.png)
 *   - item de lista         1. item numerado
 *   > citação               ``` bloco de código ```        --- (linha)
 *
 * Uma quebra de linha simples dentro do parágrafo vira <br>.
 */

const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const slugify = (text) => String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/** Só http(s), mailto, caminho interno ou âncora: nada de javascript:. */
const safeHref = (raw) => {
    const url = String(raw ?? '').trim();
    if (/^https?:\/\/[^\s]+$/i.test(url) || /^mailto:[^\s]+$/i.test(url)) return url;
    if ((url.startsWith('/') && !url.startsWith('//')) || /^#[\w-]*$/.test(url)) return url;
    return null;
};

const isExternal = (href) => /^https?:/i.test(href);

/** Recebe texto já escapado. */
const formatEmphasis = (html) => html
    .replace(/\*\*(?=\S)([^\n]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/__(?=\S)([^\n]*?\S)__/g, '<strong>$1</strong>')
    .replace(/~~(?=\S)([^\n]*?\S)~~/g, '<del>$1</del>')
    .replace(/(^|[^\w*])\*(?=\S)([^*\n]*?\S)\*(?![\w*])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_(?=\S)([^_\n]*?\S)_(?!\w)/g, '$1<em>$2</em>');

const imageTag = (alt, href) => `<img src="${escapeHtml(href)}" alt="${escapeHtml(alt)}" loading="lazy">`;

const renderInline = (text) => {
    const stash = [];
    const keep = (html) => `\u0000${stash.push(html) - 1}\u0000`;

    const withTokens = String(text)
        .replace(/`([^`\n]+)`/g, (match, code) => keep(`<code>${escapeHtml(code)}</code>`))
        .replace(/!\[([^\]\n]*)\]\(([^)\s]+)\)/g, (match, alt, url) => {
            const href = safeHref(url);
            return href ? keep(imageTag(alt, href)) : match;
        })
        .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
            const href = safeHref(url);
            if (!href) return match;
            const target = isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
            return keep(`<a href="${escapeHtml(href)}"${target}>${formatEmphasis(escapeHtml(label))}</a>`);
        });

    return formatEmphasis(escapeHtml(withTokens))
        .replace(/\u0000(\d+)\u0000/g, (match, index) => stash[Number(index)]);
};

/** Texto puro de um título, para o sumário. */
const stripInline = (text) => String(text)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`]/g, '')
    .trim();

const FENCE = /^\s*```\s*([\w+#-]*)\s*$/;
const HEADING = /^(#{1,4})\s+(.+?)\s*#*\s*$/;
const RULE = /^\s*(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/;
const QUOTE = /^\s*>\s?/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBERED = /^\s*(\d{1,9})[.)]\s+(.*)$/;
const LONE_IMAGE = /^\s*!\[([^\]\n]*)\]\(([^)\s]+)\)\s*$/;

const startsBlock = (line) => FENCE.test(line) || HEADING.test(line) || RULE.test(line)
    || QUOTE.test(line) || BULLET.test(line) || NUMBERED.test(line);

const renderParagraphs = (text) => text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${block.split('\n').map((line) => renderInline(line.trim())).join('<br>')}</p>`)
    .join('');

/**
 * Devolve { html, headings }: `headings` são as seções (##) com o id da
 * âncora, para montar o sumário da página do post.
 */
const renderMarkdown = (source) => {
    const lines = String(source ?? '').replace(/\u0000/g, '').replace(/\r\n?/g, '\n').split('\n');
    const html = [];
    const headings = [];
    const usedIds = new Map();

    const uniqueId = (text) => {
        const base = slugify(stripInline(text)) || 'secao';
        const count = usedIds.get(base) || 0;
        usedIds.set(base, count + 1);
        return count ? `${base}-${count + 1}` : base;
    };

    let index = 0;
    while (index < lines.length) {
        const line = lines[index];

        if (!line.trim()) {
            index += 1;
            continue;
        }

        const fence = FENCE.exec(line);
        if (fence) {
            const code = [];
            index += 1;
            while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
                code.push(lines[index]);
                index += 1;
            }
            index += 1;
            const language = fence[1] ? ` class="language-${escapeHtml(fence[1].toLowerCase())}"` : '';
            html.push(`<pre><code${language}>${escapeHtml(code.join('\n'))}</code></pre>`);
            continue;
        }

        const heading = HEADING.exec(line);
        if (heading) {
            // O título do post já é o <h1>: "#" e "##" viram seções (h2).
            const level = Math.max(2, heading[1].length);
            const id = uniqueId(heading[2]);
            if (level === 2) {
                headings.push({ id, text: stripInline(heading[2]) });
            }
            html.push(`<h${level} id="${id}">${renderInline(heading[2])}</h${level}>`);
            index += 1;
            continue;
        }

        if (RULE.test(line)) {
            html.push('<hr>');
            index += 1;
            continue;
        }

        if (QUOTE.test(line)) {
            const quote = [];
            while (index < lines.length && QUOTE.test(lines[index])) {
                quote.push(lines[index].replace(QUOTE, ''));
                index += 1;
            }
            html.push(`<blockquote>${renderParagraphs(quote.join('\n'))}</blockquote>`);
            continue;
        }

        if (BULLET.test(line) || NUMBERED.test(line)) {
            const ordered = !BULLET.test(line);
            const pattern = ordered ? NUMBERED : BULLET;
            const start = ordered ? Number(NUMBERED.exec(line)[1]) : 1;
            const items = [];

            while (index < lines.length && pattern.test(lines[index])) {
                const match = pattern.exec(lines[index]);
                items.push(match[match.length - 1]);
                index += 1;
                // Linha recuada logo abaixo continua o mesmo item.
                while (index < lines.length && /^\s{2,}\S/.test(lines[index]) && !startsBlock(lines[index])) {
                    items[items.length - 1] += `\n${lines[index].trim()}`;
                    index += 1;
                }
            }

            const tag = ordered ? 'ol' : 'ul';
            const startAttribute = ordered && start !== 1 ? ` start="${start}"` : '';
            const body = items.map((item) => `<li>${item.split('\n').map(renderInline).join('<br>')}</li>`).join('');
            html.push(`<${tag}${startAttribute}>${body}</${tag}>`);
            continue;
        }

        const image = LONE_IMAGE.exec(line);
        if (image && safeHref(image[2])) {
            const caption = image[1] ? `<figcaption>${escapeHtml(image[1])}</figcaption>` : '';
            html.push(`<figure>${imageTag(image[1], safeHref(image[2]))}${caption}</figure>`);
            index += 1;
            continue;
        }

        const paragraph = [];
        while (index < lines.length && lines[index].trim() && (paragraph.length === 0 || !startsBlock(lines[index]))) {
            paragraph.push(lines[index].trim());
            index += 1;
        }
        html.push(`<p>${paragraph.map(renderInline).join('<br>')}</p>`);
    }

    return { html: html.join('\n'), headings };
};

/** Minutos de leitura, a ~200 palavras por minuto. */
const estimateReadMinutes = (source) => {
    const words = String(source ?? '').replace(/[#>*_`~\[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
};

/** Resumo em texto puro, para quando o post não tem descrição. */
const plainExcerpt = (source, max = 220) => {
    const text = String(source ?? '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/^\s*(#{1,4}|>|[-*+]|\d+[.)])\s+/gm, '')
        .replace(/[*~`]/g, '')
        .replace(/(^|\s)_+|_+(?=\s|$)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

module.exports = {
    renderMarkdown,
    estimateReadMinutes,
    plainExcerpt,
    slugify,
    escapeHtml
};
