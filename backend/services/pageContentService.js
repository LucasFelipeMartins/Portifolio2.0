const path = require('path');
const config = require('../config/env');

const assetPath = (relativePath) => path.posix.join('/', relativePath).replace(/\\/g, '/');

const siteMeta = {
    brand: {
        symbol: '&gt;',
        cursor: '_'
    },
    language: {
        currentCode: 'BR',
        currentLabel: 'Português'
    },
    socialLinks: [
        { label: 'GitHub', icon: 'fa-brands fa-github', url: 'https://github.com/LucasFelipeMartins' },
        { label: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', url: 'https://www.linkedin.com/in/lucas-felipe-martins-0a18412b8' }
    ],
    footer: {
        ownerName: 'Lucas Felipe Martins',
        description: 'Desenvolvedor Full Stack e estudante de Ciência da Computação no IF Sudeste MG. Gosto de arquitetura de sistemas e de produtos bem construídos.',
        copy: '© 2026 Lucas Felipe Martins. Todos os direitos reservados.',
        columns: [
            {
                title: 'Explore',
                i18nKey: 'footer_explore',
                links: [
                    { href: '/', label: 'Início', dataKey: 'nav_home' },
                    { href: '/projetos', label: 'Projetos', dataKey: 'nav_projects' },
                    { href: '/certificados', label: 'Certificados', dataKey: 'nav_certificates' },
                    { href: '/blog', label: 'Blog', dataKey: 'nav_blog' },
                    { href: '/livros', label: 'Livros', dataKey: 'nav_books' }
                ]
            },
            {
                title: 'Sobre',
                i18nKey: 'footer_about',
                links: [
                    { href: '/#inicio', label: 'Sobre mim', dataKey: 'footer_about_me' },
                    { href: '/#experiencia', label: 'Experiências', dataKey: 'exp_title' },
                    { href: '/#tecnologias', label: 'Tecnologias', dataKey: 'tech_title' }
                ]
            },
            {
                title: 'Redes Sociais',
                i18nKey: 'footer_social',
                links: [
                    { href: 'https://github.com/LucasFelipeMartins', label: 'GitHub' },
                    { href: 'https://www.linkedin.com/in/lucas-felipe-martins-0a18412b8', label: 'LinkedIn' },
                    { href: '/contato', label: 'Entrar em Contato', dataKey: 'btn_contact' }
                ]
            }
        ]
    }
};

const navLinks = [
    { key: 'home', href: '/', label: 'Início', i18nKey: 'nav_home' },
    { key: 'projects', href: '/projetos', label: 'Projetos', i18nKey: 'nav_projects' },
    { key: 'certificates', href: '/certificados', label: 'Certificados', i18nKey: 'nav_certificates' },
    { key: 'blog', href: '/blog', label: 'Blog', i18nKey: 'nav_blog' },
    { key: 'books', href: '/livros', label: 'Livros', i18nKey: 'nav_books' },
    { key: 'contact', href: '/contato', label: 'Contato', i18nKey: 'nav_contact' }
];

const getNavLinks = (activeKey) => navLinks.map((link) => ({
    ...link,
    isActive: link.key === activeKey
}));

const siteUrl = (process.env.SITE_URL || 'https://portifolio-engenheiro-de-software-two.vercel.app').replace(/\/$/, '');

const createBaseLayout = (pageTitle, activeNav, overrides = {}) => ({
    theme: 'dark',
    pageTitle,
    pageDescription: 'Portfólio de Lucas Felipe Martins, desenvolvedor full stack: projetos, experiências e tecnologias.',
    siteUrl,
    socialImage: `${siteUrl}${assetPath('assets/img/avatar.jpeg')}`,
    brand: siteMeta.brand,
    language: siteMeta.language,
    socialLinks: siteMeta.socialLinks,
    footer: siteMeta.footer,
    navLinks: getNavLinks(activeNav),
    ...overrides
});

const getHeroContent = () => ({
    name: 'Lucas Felipe Martins',
    description: 'Desenvolvedor Full Stack. Construo aplicações web de ponta a ponta — da interface ao banco de dados — com foco em código limpo, arquitetura clara e produtos que resolvem o problema de quem usa.',
    location: 'Rio Pomba, Minas Gerais — Brasil',
    cvPath: assetPath('assets/docs/cv-lucas-felipe.pdf'),
    cvFileName: 'cv-lucas-felipe-martins.pdf',
    cvLabel: 'Baixar Currículo',
    contactCta: 'Entrar em Contato',
    avatar: assetPath('assets/img/avatar.jpeg')
});

const stats = [
    { value: '2+', i18nKey: 'stats_years', text: 'Anos construindo software, do front-end ao banco de dados' },
    { value: '20+', i18nKey: 'stats_projects', text: 'Projetos versionados e abertos no meu GitHub' },
    { value: '7', i18nKey: 'stats_users', text: 'Aplicações no ar, entre trabalhos para clientes e estudos' }
];

/* ==================== HOME: CONTEÚDO DO BANCO ==================== */

// Reservas locais: aparecem quando a coleção está vazia ou o banco não
// respondeu. São também o que o botão "Importar conteúdo atual" do painel grava.
const fallbackExperiences = require('../data/experiences');
const fallbackRecommendations = require('../data/recommendations');

const pickList = (fromDatabase, fallback) => (Array.isArray(fromDatabase) && fromDatabase.length ? fromDatabase : fallback);

const toExperienceView = (item, index) => {
    const bullets = Array.isArray(item.bullets) ? item.bullets : [];
    const bulletsEn = Array.isArray(item.bullets_en) ? item.bullets_en : [];
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const nodeText = item.nodeIcon ? '' : (item.nodeText || '');

    return {
        isContentLeft: index % 2 === 0,
        isContentRight: index % 2 === 1,
        title: item.title,
        titleEn: item.title_en || '',
        subtitle: item.subtitle,
        subtitleEn: item.subtitle_en || '',
        dateRange: item.dateRange,
        dateRangeEn: item.dateRange_en || '',
        duration: item.duration || '',
        durationEn: item.duration_en || '',
        // Sem ícone nem texto, o círculo da linha do tempo mostra uma maleta.
        nodeIcon: item.nodeIcon || (nodeText ? '' : 'fa-solid fa-briefcase'),
        nodeText,
        nodeTextSize: nodeText.length > 3 ? '0.62rem' : '0.7rem',
        hasDetails: bullets.length > 0 || tags.length > 0,
        bullets: bullets.map((text, bulletIndex) => ({ text, textEn: bulletsEn[bulletIndex] || '' })),
        tags
    };
};

const AVATAR_CLASSES = { secondary: 'recom-avatar-secondary', pink: 'recom-avatar-pink' };

const initialsOf = (name = '') => {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const toRecommendationView = (item) => ({
    name: item.name,
    initials: item.initials || initialsOf(item.name),
    avatarClass: AVATAR_CLASSES[item.color] || '',
    role: item.role || '',
    roleEn: item.role_en || '',
    text: item.text,
    textEn: item.text_en || ''
});

/**
 * Lista local da seção "Projetos em Destaque". Só aparece quando a coleção
 * ProjetosHome está vazia ou o banco não respondeu; é também o conteúdo que
 * `npm run seed:home-projects` grava no MongoDB.
 */
const fallbackHomeProjects = require('../data/homeProjects');

/** Formato que o template da home espera, venha o projeto do banco ou da lista local. */
const toHomeProjectCard = (project, { fromDatabase }) => ({
    title: project.title,
    detail: project.detail || '',
    detailEn: project.detail_en || '',
    description: project.description,
    descriptionEn: project.description_en || '',
    image: project.image || '',
    imageAlt: `Capa do projeto ${project.title}`,
    tags: Array.isArray(project.tags) ? project.tags : [],
    liveUrl: project.live_url || '',
    repoUrl: project.repo_url || '',
    // Só projetos do banco podem trocar de capa pelo modo administrador.
    imageEndpoint: fromDatabase && project.id ? `/api/home-projects/${project.id}/image` : '',
    hasUploadedImage: Boolean(project.hasUploadedImage)
});

const getFeaturedProjects = (homeProjects) => (Array.isArray(homeProjects) && homeProjects.length
    ? homeProjects.map((project) => toHomeProjectCard(project, { fromDatabase: true }))
    : fallbackHomeProjects.map((project) => toHomeProjectCard(project, { fromDatabase: false })));

const projectsPage = {
    breadcrumbHome: 'Início',
    title: 'Projetos',
    subtitle: 'Aplicações que coloquei no ar, trabalhos para clientes e projetos de faculdade. Cada card leva ao repositório e, quando existe, à versão publicada.',
    loadingText: 'Carregando projetos...'
};

const certificatesPage = {
    breadcrumbHome: 'Início',
    title: 'Certificados',
    subtitle: 'Cursos, eventos e formações que concluí. Clique em um certificado para ver a imagem completa e o código de validação.',
    loadingText: 'Carregando certificados...'
};

const booksPage = {
    title: 'Livros',
    description: 'Eu não tinha o hábito de leitura e decidi mudar isso. Criei este espaço para registrar o que já li, o que estou lendo e o que ainda quero ler — a maior parte sobre engenharia de software e desenvolvimento pessoal.',
    loadingText: 'Carregando estante de livros...'
};

const blogPage = {
    breadcrumb: 'Blog',
    title: 'Blog',
    subtitle: 'Anotações sobre arquitetura, decisões técnicas e o que aprendo construindo software de verdade.',
    loadingText: 'Buscando artigos no banco de dados...'
};

const contactPage = {
    breadcrumb: 'Contato',
    title: 'Vamos conversar?',
    subtitle: 'Tem um projeto em mente, uma vaga ou só quer trocar uma ideia sobre código? Manda uma mensagem que eu respondo o quanto antes.'
};


/**
 * Cada lista vem do banco; null ou vazia, a home usa o conteúdo local.
 */
const getHomeViewModel = ({ homeProjects = null, experiences = null, recommendations = null } = {}) => createBaseLayout('Lucas Felipe Martins — Desenvolvedor Full Stack', 'home', {
    pageDescription: 'Desenvolvedor Full Stack em Rio Pomba (MG). Aplicações web de ponta a ponta com Node.js, React, Next.js e TypeScript.',
    hero: getHeroContent(),
    stats,
    experiences: pickList(experiences, fallbackExperiences).map(toExperienceView),
    recommendations: pickList(recommendations, fallbackRecommendations).map(toRecommendationView),
    featuredProjects: getFeaturedProjects(homeProjects),
    footerAdminLink: true
});

const getProjectsViewModel = () => createBaseLayout('Projetos | Lucas Felipe Martins', 'projects', {
    pageDescription: 'Projetos full stack de Lucas Felipe Martins: cardápio digital por QR Code, CineMatch, GestorPro, vitrine de vendas e mais.',
    projectsPage
});

const getCertificatesViewModel = () => createBaseLayout('Certificados | Lucas Felipe Martins', 'certificates', {
    pageDescription: 'Certificados de cursos, eventos e formações de Lucas Felipe Martins, com instituição, data e código de validação.',
    certificatesPage,
    adminBar: { canAddCertificate: true }
});

const getBooksViewModel = () => createBaseLayout('Livros | Lucas Felipe Martins', 'books', {
    pageDescription: 'Estante de leitura de Lucas Felipe Martins: livros lidos, em leitura e na fila sobre engenharia de software e carreira.',
    booksPage
});

const getBlogViewModel = () => createBaseLayout('Blog | Lucas Felipe Martins', 'blog', {
    pageDescription: 'Textos sobre arquitetura, decisões técnicas e aprendizados no desenvolvimento de software.',
    blogPage
});

/** Página /blog/<slug>. `post` vem de postService.getPostPage. */
const getPostViewModel = (post) => createBaseLayout(`${post.title} | Blog`, 'blog', {
    pageDescription: post.description,
    ...(post.cover ? { socialImage: /^https?:/i.test(post.cover) ? post.cover : `${siteUrl}${post.cover}` } : {}),
    post: {
        ...post,
        hasEn: Boolean(post.htmlEn),
        hasToc: post.toc.length > 0,
        hasTocEn: post.tocEn.length > 0,
        tags: post.tags
    }
});

const getNotFoundViewModel = ({ title, message, code = '404', i18nTitle = 'notfound_title', i18nMessage = 'notfound_text' } = {}) => createBaseLayout('Página não encontrada | Lucas Felipe Martins', '', {
    pageDescription: '',
    notFound: {
        code,
        title: title || 'Página não encontrada',
        message: message || 'O endereço pode ter mudado ou o conteúdo foi removido.',
        i18nTitle,
        i18nMessage
    }
});

const getAdminViewModel = () => createBaseLayout('Painel | Lucas Felipe Martins', '', {
    pageDescription: '',
    extraHead: '<meta name="robots" content="noindex, nofollow">'
});

const getContactViewModel = () => createBaseLayout('Contato | Lucas Felipe Martins', 'contact', {
    pageDescription: 'Fale com Lucas Felipe Martins sobre projetos, vagas ou parcerias.',
    contactPage,
    security: {
        captchaSiteKey: config.security?.captcha?.siteKey || '',
        captchaEnabled: Boolean(config.security?.captcha?.siteKey)
    }
});

module.exports = {
    getHomeViewModel,
    getProjectsViewModel,
    getCertificatesViewModel,
    getBooksViewModel,
    getBlogViewModel,
    getPostViewModel,
    getContactViewModel,
    getNotFoundViewModel,
    getAdminViewModel
};
