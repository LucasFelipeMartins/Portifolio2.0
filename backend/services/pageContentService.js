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

const experiences = [
    {
        isContentLeft: true,
        title: 'Desenvolvedor Full Stack',
        subtitle: 'Projetos para clientes · Freelancer',
        titleKey: 'exp_1_title',
        subtitleKey: 'exp_1_desc',
        dateRange: '2026 - atual',
        duration: 'Em andamento',
        node: '<i class="fa-solid fa-briefcase" style="font-size: 0.9rem;"></i>',
        hasDetails: true,
        bullets: [
            { key: 'exp_1_b1', text: 'Cardápio digital por QR Code com avaliações dos próprios clientes e painel administrativo para o dono do estabelecimento.' },
            { key: 'exp_1_b2', text: 'Vitrine de produtos que fecha a venda pelo WhatsApp, com gestão de coleções, estoque e aviso de novidades.' },
            { key: 'exp_1_b3', text: 'Site institucional do Grupo NORP, servido por um backend Express em TypeScript publicado como função serverless.' },
            { key: 'exp_1_b4', text: 'Cada cliente roda a própria instalação, com banco de dados e credenciais isolados.' }
        ],
        tags: ['Next.js', 'TypeScript', 'Prisma', 'MongoDB', 'Tailwind', 'Vercel']
    },
    {
        isContentRight: true,
        title: 'Desenvolvedor Full Stack',
        subtitle: 'EMCOMP · Empresa Júnior do IF Sudeste MG',
        titleKey: 'exp_2_title',
        subtitleKey: 'exp_2_desc',
        dateRange: '2025 - atual',
        duration: 'Em andamento',
        node: '<i class="fa-solid fa-code" style="font-size: 0.9rem;"></i>',
        hasDetails: true,
        bullets: [
            { key: 'exp_2_b1', text: 'Loja virtual de roupas com foco na experiência do usuário e na gestão completa do sistema.' },
            { key: 'exp_2_b2', text: 'Front-end em React.js com TailwindCSS, entregando uma interface responsiva e moderna.' },
            { key: 'exp_2_b3', text: 'APIs REST em Node.js e Adonis, integradas ao banco PostgreSQL.' },
            { key: 'exp_2_b4', text: 'Cadastro de clientes, login, carrinho de compras e filtros por categoria, preço e tamanho.' }
        ],
        tags: ['React.js', 'TailwindCSS', 'Node.js', 'Adonis', 'PostgreSQL']
    },
    {
        isContentLeft: true,
        title: 'Engenharia de Software',
        subtitle: 'TCC · Plataforma Ryse (saúde, nutrição e treino)',
        titleKey: 'exp_3_title',
        subtitleKey: 'exp_3_desc',
        dateRange: '2026 - atual',
        duration: 'Em andamento',
        node: '<i class="fa-solid fa-diagram-project" style="font-size: 0.9rem;"></i>',
        hasDetails: true,
        bullets: [
            { key: 'exp_3_b1', text: 'Modelagem de uma plataforma que unifica exames médicos, planos nutricionais e fichas de treino.' },
            { key: 'exp_3_b2', text: 'Diagramas de classes, casos de uso, atividades, máquina de estados e implantação.' },
            { key: 'exp_3_b3', text: 'Arquitetura híbrida: um motor de regras de IA gera a pré-análise e o profissional humano valida.' },
            { key: 'exp_3_b4', text: 'Protótipos de interface e relatórios de estimativa de esforço e tamanho do software.' }
        ],
        tags: ['UML', 'Arquitetura de Software', 'UI/UX', 'Métricas de Software']
    },
    {
        isContentRight: true,
        title: 'Desenvolvedor Full Stack',
        subtitle: 'Ateliê Artesanal · Freelancer',
        titleKey: 'exp_4_title',
        subtitleKey: 'exp_4_desc',
        dateRange: '2025 - atual',
        duration: 'Em andamento',
        node: '<span style="font-size: 0.62rem;">ateliê</span>',
        hasDetails: true,
        bullets: [
            { key: 'exp_4_b1', text: 'Loja virtual para um ateliê de produtos artesanais, com catálogo e página de produto.' },
            { key: 'exp_4_b2', text: 'Renderização no servidor com Express e Mustache, sobre TypeScript.' },
            { key: 'exp_4_b3', text: 'Modelagem dos dados de produtos, pedidos e clientes em MongoDB.' },
            { key: 'exp_4_b4', text: 'Identidade visual personalizada, seguindo a marca do ateliê.' }
        ],
        tags: ['TypeScript', 'Node.js', 'Express', 'Mustache', 'MongoDB']
    },
    {
        isContentLeft: true,
        title: 'Desenvolvedor Front-end',
        subtitle: 'Formação B7Web · Projetos práticos',
        titleKey: 'exp_5_title',
        subtitleKey: 'exp_5_desc',
        dateRange: '2025',
        duration: 'Concluído',
        node: '<span style="font-size: 0.7rem;">B7</span>',
        hasDetails: true,
        bullets: [
            { key: 'exp_5_b1', text: 'Página de uma hamburgueria moderna, responsiva em desktop, tablet e mobile.' },
            { key: 'exp_5_b2', text: 'Cadastro com validação de campos e mensagens de erro em tempo real.' },
            { key: 'exp_5_b3', text: 'Plataforma de blog com funcionalidades sociais: postar, remover, seguir e deixar de seguir.' },
            { key: 'exp_5_b4', text: 'Back-end em PHP e Laravel com autenticação, permissões de acesso e controle de sessões.' }
        ],
        tags: ['HTML', 'CSS', 'JavaScript', 'React.js', 'PHP', 'Laravel', 'MySQL']
    }
];

const featuredProjects = [
    {
        titleKey: 'proj_1_title',
        title: '$ CineMatch',
        detailKey: 'proj_1_det',
        detail: 'App + servidor • Flutter e Express',
        descKey: 'proj_1_desc',
        description: 'Um "Tinder de filmes" para decidir o que assistir sem discussão. Duas pessoas ou um grupo de até dez entram na mesma sala, deslizam os filmes e o app mostra no que todo mundo concordou. Conta própria por pessoa, sala com código de seis letras e QR Code, votação no ritmo de cada um e match na hora.',
        image: assetPath('assets/img/projects/cinematch.svg'),
        imageAlt: 'Capa do projeto CineMatch',
        liveUrl: 'https://cine-match-omega-five.vercel.app',
        repoUrl: 'https://github.com/LucasFelipeMartins/CineMatch',
        tags: [
            { key: 'tag_flutter', label: 'Flutter' },
            { key: 'tag_dart', label: 'Dart' },
            { key: 'tag_node', label: 'Node.js' },
            { key: 'tag_express', label: 'Express' },
            { key: 'tag_mongodb', label: 'MongoDB' }
        ]
    },
    {
        titleKey: 'proj_2_title',
        title: '$ Cardápio Digital',
        detailKey: 'proj_2_det',
        detail: 'Produto para clientes • Next.js',
        descKey: 'proj_2_desc',
        description: 'Cardápio por QR Code para hamburguerias, com notas de 0 a 10 dadas pelos próprios clientes. Quem senta na mesa aponta a câmera e vê foto, ingredientes, preço e a média de quem já comeu o lanche. O dono acompanha tudo por um painel administrativo, com uma instalação isolada por estabelecimento.',
        image: assetPath('assets/img/projects/cardapio-digital.svg'),
        imageAlt: 'Capa do projeto Cardápio Digital com Avaliações',
        liveUrl: 'https://sistema-avaliacao-nu.vercel.app',
        repoUrl: 'https://github.com/LucasFelipeMartins/Sistema-Avaliacao',
        tags: [
            { key: 'tag_next', label: 'Next.js' },
            { key: 'tag_typescript', label: 'TypeScript' },
            { key: 'tag_prisma', label: 'Prisma' },
            { key: 'tag_mongodb', label: 'MongoDB' },
            { key: 'tag_tailwind', label: 'Tailwind' }
        ]
    },
    {
        titleKey: 'proj_3_title',
        title: '$ GestorPro',
        detailKey: 'proj_3_det',
        detail: 'Web e Android • React e Express',
        descKey: 'proj_3_desc',
        description: 'Plataforma de gestão de clientes e tarefas pensada para dar visão rápida da operação: cadastro, edição e remoção, prioridades, status e conclusão em poucos cliques. API em Express com autenticação JWT, Helmet e rate limit; front em React com Vite, empacotado também como aplicativo Android via Capacitor.',
        image: assetPath('assets/img/projects/gestorpro.svg'),
        imageAlt: 'Capa do projeto GestorPro',
        liveUrl: 'https://gesto-finance.vercel.app',
        repoUrl: 'https://github.com/LucasFelipeMartins/GestoFinance',
        tags: [
            { key: 'tag_react', label: 'React.js' },
            { key: 'tag_typescript', label: 'TypeScript' },
            { key: 'tag_express', label: 'Express' },
            { key: 'tag_mongodb', label: 'MongoDB' },
            { key: 'tag_jwt', label: 'JWT' }
        ]
    }
];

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

const postPage = {
    backLabel: 'Voltar para o Blog',
    title: 'Seu projeto realmente precisava de Next.js?',
    date: '28 de fevereiro de 2026',
    readTime: '3 min de leitura',
    shareLabel: 'Compartilhar este post'
};

const getHomeViewModel = () => createBaseLayout('Lucas Felipe Martins — Desenvolvedor Full Stack', 'home', {
    pageDescription: 'Desenvolvedor Full Stack em Rio Pomba (MG). Aplicações web de ponta a ponta com Node.js, React, Next.js e TypeScript.',
    hero: getHeroContent(),
    stats,
    experiences,
    featuredProjects
});

const getProjectsViewModel = () => createBaseLayout('Projetos | Lucas Felipe Martins', 'projects', {
    pageDescription: 'Projetos full stack de Lucas Felipe Martins: cardápio digital por QR Code, CineMatch, GestorPro, vitrine de vendas e mais.',
    projectsPage
});

const getCertificatesViewModel = () => createBaseLayout('Certificados | Lucas Felipe Martins', 'certificates', {
    pageDescription: 'Certificados de cursos, eventos e formações de Lucas Felipe Martins, com instituição, data e código de validação.',
    certificatesPage
});

const getBooksViewModel = () => createBaseLayout('Livros | Lucas Felipe Martins', 'books', {
    pageDescription: 'Estante de leitura de Lucas Felipe Martins: livros lidos, em leitura e na fila sobre engenharia de software e carreira.',
    booksPage
});

const getBlogViewModel = () => createBaseLayout('Blog | Lucas Felipe Martins', 'blog', {
    pageDescription: 'Textos sobre arquitetura, decisões técnicas e aprendizados no desenvolvimento de software.',
    blogPage
});

const getPostViewModel = () => createBaseLayout('Seu projeto precisava de Next.js? | Blog', 'blog', {
    pageDescription: 'Por que tantos times estão migrando de Next.js para TanStack — e o que isso diz sobre escolher framework antes de pensar em arquitetura.',
    postPage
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
    getContactViewModel
};
