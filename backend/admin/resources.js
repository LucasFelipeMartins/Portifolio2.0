const f = require('../utils/fields');
const { createError } = require('../utils/imageUpload');
const { slugify, estimateReadMinutes, plainExcerpt } = require('../utils/markdown');

const homeProjectRepository = require('../repositories/homeProjectRepository');
const projectRepository = require('../repositories/projectRepository');
const experienceRepository = require('../repositories/experienceRepository');
const recommendationRepository = require('../repositories/recommendationRepository');
const postRepository = require('../repositories/postRepository');
const certificateRepository = require('../repositories/certificateRepository');
const bookRepository = require('../repositories/bookRepository');

const homeProjectService = require('../services/homeProjectService');
const projectService = require('../services/projectService');
const postService = require('../services/postService');
const certificateService = require('../services/certificateService');
const bookService = require('../services/bookService');

/**
 * As seções do painel /admin. Cada uma diz:
 *   - quais campos o formulário tem (e como validar cada um);
 *   - se aceita imagem enviada, e em qual campo ela fica;
 *   - como o item aparece na lista do painel (summarize);
 *   - qual conteúdo o botão "Importar conteúdo atual" grava (defaults).
 *
 * O painel monta os formulários a partir daqui (GET /api/admin/resources):
 * para ganhar um campo novo, basta descrevê-lo aqui e no model.
 */

// "Hoje" no fuso do Brasil: depois das 21h o UTC já está no dia seguinte.
const todayInBrazil = () => new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())}T00:00:00Z`);

const PROJECT_CATEGORIES = [
    { value: 'frontend', label: 'Frontend' },
    { value: 'backend', label: 'Backend' },
    { value: 'fullstack', label: 'Fullstack' }
];

const PROJECT_STATUS = [
    { value: 'production', label: 'Em produção' },
    { value: 'progress', label: 'Em andamento' },
    { value: 'finished', label: 'Finalizado' }
];

const BOOK_CATEGORIES = [
    { value: 'eng', label: 'Engenharia de Software' },
    { value: 'Dev.pessoal', label: 'Dev. Pessoal' },
    { value: 'outro', label: 'Outro' }
];

const BOOK_STATUS = [
    { value: 'lido', label: 'Lido' },
    { value: 'lendo', label: 'Lendo' },
    { value: 'quero', label: 'Quero ler' }
];

const AVATAR_COLORS = [
    { value: 'primary', label: 'Cor principal do tema' },
    { value: 'secondary', label: 'Ciano' },
    { value: 'pink', label: 'Rosa' }
];

const labelOf = (options, value) => options.find((option) => option.value === value)?.label || '';

const formatDate = (value) => (value
    ? new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '');

const compact = (items) => items.filter(Boolean);

const initialsOf = (name = '') => {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const EN = { group: 'en' };

const resources = [
    {
        key: 'home-projects',
        label: 'Projetos da home',
        singular: 'projeto da home',
        icon: 'fa-solid fa-star',
        description: 'Os cards de "Projetos em Destaque" da página inicial. A ordem desta lista é a ordem do site.',
        emptyNote: 'Enquanto esta lista estiver vazia, a home mostra os 3 projetos padrão que estão no código.',
        publicUrl: '/#projetos',
        repository: homeProjectRepository,
        images: homeProjectService.images,
        upload: { label: 'Capa do projeto', help: 'Um print do projeto. Tem prioridade sobre a "Imagem padrão".', aspect: '16 / 9' },
        ordered: true,
        defaults: require('../data/homeProjects'),
        matchBy: 'title',
        fields: {
            title: f.text('Título', { required: true, max: 120 }),
            detail: f.text('Linha de detalhe', { max: 120, placeholder: 'App + servidor • Flutter e Express', help: 'Aparece logo abaixo do título.' }),
            description: f.longText('Descrição', { required: true, max: 1200, rows: 5 }),
            tags: f.list('Tecnologias', { placeholder: 'React, Node.js, MongoDB', help: 'Separe por vírgula.' }),
            live_url: f.url('Link do site no ar', { half: true, placeholder: 'https://' }),
            repo_url: f.url('Link do repositório', { half: true, placeholder: 'https://github.com/...' }),
            image: f.url('Imagem padrão', { allowPath: true, placeholder: '/assets/img/projects/...', help: 'Caminho ou link. Só é usada quando nenhuma capa foi enviada.' }),
            detail_en: f.text('Linha de detalhe (inglês)', { ...EN, max: 120 }),
            description_en: f.longText('Descrição (inglês)', { ...EN, max: 1200, rows: 5 })
        },
        summarize: (doc, { thumb }) => ({
            title: doc.title,
            meta: compact([doc.detail, (doc.tags || []).slice(0, 4).join(', ')]),
            thumb
        })
    },
    {
        key: 'projects',
        label: 'Projetos',
        singular: 'projeto',
        icon: 'fa-solid fa-diagram-project',
        description: 'Todos os projetos da página /projetos, com os filtros de categoria e status.',
        publicUrl: '/projetos',
        repository: projectRepository,
        images: projectService.images,
        upload: { label: 'Capa do projeto', help: 'Um print do projeto. Tem prioridade sobre a "Imagem padrão".', aspect: '16 / 9' },
        defaults: require('../data/projects'),
        matchBy: 'title',
        fields: {
            title: f.text('Título', { required: true, max: 120 }),
            description: f.longText('Descrição', { required: true, max: 2000, rows: 6 }),
            category: f.choice('Categoria', { options: PROJECT_CATEGORIES, half: true }),
            status: f.choice('Status', { options: PROJECT_STATUS, half: true }),
            date: f.text('Período', { max: 40, half: true, placeholder: '2025 - 2026' }),
            tags: f.list('Tecnologias', { half: true, placeholder: 'React, Node.js', help: 'Separe por vírgula.' }),
            live_url: f.url('Link do site no ar', { half: true, placeholder: 'https://' }),
            repo_url: f.url('Link do repositório', { half: true, placeholder: 'https://github.com/...' }),
            image: f.url('Imagem padrão', { allowPath: true, placeholder: '/assets/img/projects/...', help: 'Caminho ou link. Só é usada quando nenhuma capa foi enviada.' }),
            description_en: f.longText('Descrição (inglês)', { ...EN, max: 2000, rows: 6 })
        },
        summarize: (doc, { thumb }) => ({
            title: doc.title,
            meta: compact([labelOf(PROJECT_CATEGORIES, doc.category), labelOf(PROJECT_STATUS, doc.status), doc.date]),
            thumb
        })
    },
    {
        key: 'experiences',
        label: 'Experiências',
        singular: 'experiência',
        icon: 'fa-solid fa-briefcase',
        description: 'A linha do tempo de "Experiências Profissionais" da home. A ordem desta lista é a ordem do site.',
        emptyNote: 'Enquanto esta lista estiver vazia, a home mostra as experiências padrão que estão no código.',
        publicUrl: '/#experiencia',
        repository: experienceRepository,
        ordered: true,
        defaults: require('../data/experiences'),
        matchBy: 'subtitle',
        fields: {
            title: f.text('Cargo', { required: true, max: 120, half: true, placeholder: 'Desenvolvedor Full Stack' }),
            subtitle: f.text('Empresa ou contexto', { required: true, max: 160, half: true, placeholder: 'EMCOMP · Empresa Júnior' }),
            dateRange: f.text('Período', { required: true, max: 40, half: true, placeholder: '2025 - atual' }),
            duration: f.text('Situação', { max: 40, half: true, placeholder: 'Em andamento' }),
            nodeIcon: f.icon('Ícone na linha do tempo', { half: true, placeholder: 'fa-solid fa-briefcase', help: 'Classe do Font Awesome (fontawesome.com/icons).' }),
            nodeText: f.text('Ou um texto curto no lugar do ícone', { max: 8, half: true, placeholder: 'B7' }),
            bullets: f.list('O que você fez', { separator: 'line', itemMax: 300, maxItems: 12, rows: 5, help: 'Um tópico por linha.' }),
            tags: f.list('Tecnologias', { placeholder: 'React.js, Node.js', help: 'Separe por vírgula.' }),
            title_en: f.text('Cargo (inglês)', { ...EN, max: 120, half: true }),
            subtitle_en: f.text('Empresa ou contexto (inglês)', { ...EN, max: 160, half: true }),
            dateRange_en: f.text('Período (inglês)', { ...EN, max: 40, half: true, placeholder: '2025 - present' }),
            duration_en: f.text('Situação (inglês)', { ...EN, max: 40, half: true, placeholder: 'Ongoing' }),
            bullets_en: f.list('O que você fez (inglês)', { ...EN, separator: 'line', itemMax: 300, maxItems: 12, rows: 5, help: 'Um tópico por linha, na mesma ordem do português.' })
        },
        summarize: (doc) => ({
            title: doc.title,
            meta: compact([doc.subtitle, doc.dateRange]),
            icon: doc.nodeIcon || '',
            badgeText: doc.nodeIcon ? '' : (doc.nodeText || '')
        })
    },
    {
        key: 'recommendations',
        label: 'Recomendações',
        singular: 'recomendação',
        icon: 'fa-solid fa-quote-left',
        description: 'Os depoimentos da seção "Recomendações" da home. A ordem desta lista é a ordem do site.',
        emptyNote: 'Enquanto esta lista estiver vazia, a home mostra as recomendações padrão que estão no código.',
        publicUrl: '/#recomendacoes',
        repository: recommendationRepository,
        ordered: true,
        defaults: require('../data/recommendations'),
        matchBy: 'name',
        fields: {
            name: f.text('Nome', { required: true, max: 80, half: true }),
            initials: f.text('Iniciais do avatar', { max: 3, half: true, placeholder: 'FJ', help: 'Vazio: usa as iniciais do nome.' }),
            role: f.text('Cargo ou relação', { max: 120, half: true, placeholder: 'Cliente · Ateliê' }),
            color: f.choice('Cor do avatar', { options: AVATAR_COLORS, half: true, defaultValue: 'primary' }),
            text: f.longText('Depoimento', { required: true, max: 1200, rows: 5, help: 'Sem aspas: o site já coloca.' }),
            role_en: f.text('Cargo ou relação (inglês)', { ...EN, max: 120 }),
            text_en: f.longText('Depoimento (inglês)', { ...EN, max: 1200, rows: 5 })
        },
        summarize: (doc) => ({
            title: doc.name,
            meta: compact([doc.role, `“${plainExcerpt(doc.text, 90)}”`]),
            avatar: { text: doc.initials || initialsOf(doc.name), color: doc.color || 'primary' }
        })
    },
    {
        key: 'posts',
        label: 'Blog',
        singular: 'post',
        icon: 'fa-solid fa-pen-nib',
        description: 'Curiosidades, novidades e dicas. Cada post publicado ganha uma página em /blog/<endereço>.',
        publicUrl: '/blog',
        repository: postRepository,
        images: postService.images,
        upload: { label: 'Imagem de capa', help: 'Opcional. Aparece no card do blog e no topo do post.', aspect: '16 / 9' },
        defaults: require('../data/posts'),
        matchBy: 'slug',
        wide: true,
        fields: {
            title: f.text('Título', { required: true, max: 160 }),
            category: f.choice('Categoria', { options: postService.POST_CATEGORIES.map(({ value, label }) => ({ value, label })), half: true, defaultValue: 'dica' }),
            publishedAt: f.date('Data de publicação', { half: true, help: 'Vazio: hoje.' }),
            slug: f.text('Endereço', { max: 80, half: true, placeholder: 'gerado a partir do título', help: 'O post fica em /blog/<endereço>.' }),
            published: f.bool('Publicado', { half: true, defaultValue: true, help: 'Desmarcado, o post fica como rascunho e não aparece no site.' }),
            description: f.longText('Resumo', { max: 400, rows: 3, help: 'Aparece no card do blog. Vazio: usa o começo do texto.' }),
            content: f.markdown('Texto', { max: 60000 }),
            tags: f.list('Tags', { placeholder: 'Carreira, JavaScript', help: 'Separe por vírgula.' }),
            url: f.url('Link externo', { allowPath: true, help: 'Opcional. Preenchido, o card do blog abre este link em vez da página do post.' }),
            title_en: f.text('Título (inglês)', { ...EN, max: 160 }),
            description_en: f.longText('Resumo (inglês)', { ...EN, max: 400, rows: 3 }),
            content_en: f.markdown('Texto (inglês)', { ...EN, max: 60000 })
        },
        /** Endereço único, data padrão e tempo de leitura calculado do texto. */
        prepare: async (set, unset, { id }) => {
            if (!set.content && !set.url) {
                throw createError('Escreva o texto do post (ou informe um link externo).');
            }

            const base = slugify(set.slug || set.title) || 'post';
            let slug = base;
            for (let attempt = 2; attempt <= 50; attempt += 1) {
                const owner = await postRepository.findOne({ slug });
                if (!owner || String(owner._id) === String(id)) break;
                slug = `${base.slice(0, 74)}-${attempt}`;
            }
            set.slug = slug;
            delete unset.slug;

            if (!set.publishedAt) {
                set.publishedAt = todayInBrazil();
                delete unset.publishedAt;
            }

            if (set.content) {
                set.readMinutes = estimateReadMinutes(set.content);
            } else {
                unset.readMinutes = 1;
            }
        },
        extraValues: (doc) => ({ views: doc.views || 0 }),
        summarize: (doc, { thumb }) => ({
            title: doc.title,
            meta: compact([
                postService.findCategory(doc.category)?.label,
                formatDate(doc.publishedAt) || doc.date,
                `${doc.views || 0} ${doc.views === 1 ? 'visualização' : 'visualizações'}`
            ]),
            badges: postService.isPublished(doc) ? [] : [{ label: 'Rascunho', tone: 'muted' }],
            thumb,
            link: postService.isPublished(doc) && doc.slug && doc.content ? `/blog/${doc.slug}` : ''
        })
    },
    {
        key: 'certificates',
        label: 'Certificados',
        singular: 'certificado',
        icon: 'fa-solid fa-award',
        description: 'Os certificados da página /certificados, do mais recente para o mais antigo.',
        publicUrl: '/certificados',
        repository: certificateRepository,
        images: certificateService.images,
        upload: { label: 'Imagem do certificado', required: true, help: 'JPG, PNG ou WebP. Ela é reduzida no navegador antes do envio.', aspect: '1.41 / 1' },
        fields: {
            title: f.text('Nome do certificado', { required: true, max: 160, placeholder: 'Node.js: APIs REST com Express' }),
            subject: f.text('Certificado de', { required: true, max: 120, half: true, placeholder: 'Conclusão de curso' }),
            issuer: f.text('Instituição', { required: true, max: 120, half: true, placeholder: 'Alura, Udemy...' }),
            issuedAt: f.date('Data de emissão', { required: true, notFuture: true, half: true }),
            code: f.text('Código do certificado', { max: 120, half: true }),
            url: f.url('Link de verificação', { placeholder: 'https://' })
        },
        summarize: (doc, { thumb }) => ({
            title: doc.title,
            meta: compact([doc.subject, doc.issuer, formatDate(doc.issuedAt)]),
            thumb
        })
    },
    {
        key: 'books',
        label: 'Livros',
        singular: 'livro',
        icon: 'fa-solid fa-book',
        description: 'A estante da página /livros.',
        publicUrl: '/livros',
        repository: bookRepository,
        images: bookService.images,
        upload: { label: 'Capa do livro', help: 'Opcional. Tem prioridade sobre a "Capa por link".', aspect: '2 / 3' },
        fields: {
            title: f.text('Título', { required: true, max: 160 }),
            author: f.text('Autor', { required: true, max: 120, half: true }),
            category: f.choice('Categoria', { options: BOOK_CATEGORIES, half: true }),
            status: f.choice('Status', { options: BOOK_STATUS, half: true, defaultValue: 'quero' }),
            amazon_link: f.url('Link da Amazon', { half: true, placeholder: 'https://amazon.com.br/...' }),
            image: f.url('Capa por link', { allowPath: true, placeholder: 'https://...', help: 'Usada quando nenhuma capa foi enviada.' })
        },
        summarize: (doc, { thumb }) => ({
            title: doc.title,
            meta: compact([doc.author, labelOf(BOOK_STATUS, doc.status), labelOf(BOOK_CATEGORIES, doc.category)]),
            thumb,
            thumbShape: 'book'
        })
    }
];

const findResource = (key) => resources.find((resource) => resource.key === key) || null;

module.exports = { resources, findResource, initialsOf };
