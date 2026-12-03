const STORAGE_KEY = 'lang';
const DEFAULT_LANG = 'pt';

const translations = {
    pt: {
        nav_home: "Início",
        nav_projects: "Projetos",
        nav_blog: "Blog",
        nav_books: "Livros",
        nav_contact: "Contato",
        hero_desc: "Desenvolvedor Full Stack. Construo aplicações web de ponta a ponta — da interface ao banco de dados — com foco em código limpo, arquitetura clara e produtos que resolvem o problema de quem usa.",
        hero_location: "Rio Pomba, Minas Gerais — Brasil",
        btn_cv: "Baixar Currículo",
        btn_contact: "Entrar em Contato",
        stats_years: "Anos construindo software, do front-end ao banco de dados",
        stats_projects: "Projetos versionados e abertos no meu GitHub",
        stats_users: "Aplicações no ar, entre trabalhos para clientes e estudos",

        exp_title: "Experiências Profissionais",

        proj_title: "Projetos em Destaque",
        proj_1_title: "$ CineMatch",
        proj_1_det: "App + servidor • Flutter e Express",
        proj_1_desc: "Um \"Tinder de filmes\" para decidir o que assistir sem discussão. Duas pessoas ou um grupo de até dez entram na mesma sala, deslizam os filmes e o app mostra no que todo mundo concordou. Conta própria por pessoa, sala com código de seis letras e QR Code, votação no ritmo de cada um e match na hora.",
        proj_2_title: "$ Cardápio Digital",
        proj_2_det: "Produto para clientes • Next.js",
        proj_2_desc: "Cardápio por QR Code para hamburguerias, com notas de 0 a 10 dadas pelos próprios clientes. Quem senta na mesa aponta a câmera e vê foto, ingredientes, preço e a média de quem já comeu o lanche. O dono acompanha tudo por um painel administrativo, com uma instalação isolada por estabelecimento.",
        proj_3_title: "$ GestorPro",
        proj_3_det: "Web e Android • React e Express",
        proj_3_desc: "Plataforma de gestão de clientes e tarefas pensada para dar visão rápida da operação: cadastro, edição e remoção, prioridades, status e conclusão em poucos cliques. API em Express com autenticação JWT, Helmet e rate limit; front em React com Vite, empacotado também como aplicativo Android via Capacitor.",
        proj_live: "Ver ao vivo",
        proj_repo: "Repositório",
        proj_view: "Ver Projeto",
        proj_see_all: "Ver todos os projetos",
        proj_cover_change: "Trocar imagem",
        proj_cover_reset: "Restaurar",
        proj_cover_reset_confirm: "Remover a imagem enviada e voltar para a capa padrão?",
        proj_loading: "Carregando projetos...",
        proj_empty: "Nenhum projeto cadastrado ainda.",

        tech_title: "Tecnologias",
        tech_java: "Java",
        tech_cpp: "C++",
        tech_php: "PHP",
        tech_laravel: "Laravel",
        tech_python: "Python",
        tech_node: "Node.js",
        tech_adonis: "Adonis",
        tech_vue: "Vue.js",
        tech_typescript: "TypeScript",
        tech_react: "React.js",
        tech_next: "Next.js",
        tech_bootstrap: "Bootstrap",
        tech_tailwind: "Tailwind",
        tech_git: "Git",
        tech_github: "GitHub",
        tech_mysql: "MySQL",
        tech_postgres: "PostgreSQL",
        tech_mongo: "MongoDB",
        tech_express: "Express",
        tech_docker: "Docker",

        rec_title: "Recomendações",

        blog_title: "Últimos Posts",
        home_blog_empty: "Ainda não existe nenhum post publicado. O blog está em construção.",
        blog_read: "Ler post",
        blog_no_date: "Data não informada",
        blog_loading: "Carregando artigos...",
        blog_empty: "Página em construção...",
        footer_admin: "Página administrador",
        admin_panel: "Painel",
        blog_cat_all: "Todos",
        blog_cat_dica: "Dica",
        blog_cat_novidade: "Novidade",
        blog_cat_curiosidade: "Curiosidade",
        blog_error: "Não foi possível carregar os posts agora.",
        post_read_minutes: "min de leitura",
        post_views: "visualizações",
        back_to_blog_label: "Voltar para o Blog",
        notfound_title: "Página não encontrada",
        notfound_text: "O endereço pode ter mudado ou o conteúdo foi removido.",
        notfound_post_title: "Post não encontrado",
        notfound_post_text: "Este post não existe ou ainda não foi publicado.",
        notfound_down_title: "Blog indisponível",
        notfound_down_text: "Não foi possível carregar este post agora. Tente de novo em instantes.",
        notfound_home: "Ir para o início",
        notfound_blog: "Ver o blog",

        footer_desc: "Desenvolvedor Full Stack e estudante de Ciência da Computação no IF Sudeste MG. Gosto de arquitetura de sistemas e de produtos bem construídos.",
        footer_explore: "Explore",
        footer_about: "Sobre",
        footer_about_me: "Sobre mim",
        footer_social: "Redes Sociais",
        footer_copy: "© 2026 Lucas Felipe Martins. Todos os direitos reservados.",

        books_title: "Livros",
        books_desc: "Eu não tinha o hábito de leitura e decidi mudar isso. Criei este espaço para registrar o que já li, o que estou lendo e o que ainda quero ler — a maior parte sobre engenharia de software e desenvolvimento pessoal.",
        books_loading: "Carregando estante...",
        books_empty: "Nenhum livro cadastrado ainda.",

        nav_certificates: "Certificados",
        page_cert_title: "Certificados",
        page_cert_sub: "Cursos, eventos e formações que concluí. Clique em um certificado para ver a imagem completa e o código de validação.",
        cert_loading: "Carregando certificados...",
        cert_empty: "Nenhum certificado cadastrado ainda.",
        cert_error: "Não foi possível carregar os certificados.",
        cert_filter_type: "Certificado de",
        cert_all: "Todos",
        cert_issuer: "Instituição",
        cert_issued: "Emitido em",
        cert_code: "Código",
        cert_copy: "Copiar código",
        cert_copied: "Código copiado!",
        cert_view: "Ver certificado",
        cert_verify: "Verificar autenticidade",
        cert_close: "Fechar",
        cert_delete: "Remover",
        cert_delete_confirm: "Remover o certificado \"{title}\"? Essa ação não pode ser desfeita.",
        cert_admin_mode: "Modo administrador",
        cert_admin_exit: "Sair",
        cert_add: "Adicionar certificado",
        cert_form_title: "Novo certificado",
        cert_form_image: "Imagem do certificado",
        cert_form_image_hint: "Clique ou arraste a imagem aqui",
        cert_form_name: "Nome do certificado",
        cert_form_name_ph: "Ex.: Node.js: APIs REST com Express",
        cert_form_subject: "Certificado de",
        cert_form_subject_ph: "Ex.: Conclusão de curso",
        cert_form_issuer: "Instituição",
        cert_form_issuer_ph: "Ex.: Alura, Udemy",
        cert_form_date: "Data de emissão",
        cert_form_code: "Código do certificado",
        cert_form_code_ph: "Ex.: 3f1c-a9b2-77de",
        cert_form_url: "Link de verificação",
        cert_form_url_ph: "https://",
        cert_form_optional: "(opcional)",
        cert_form_cancel: "Cancelar",
        cert_form_save: "Salvar certificado",
        cert_form_saving: "Salvando...",
        cert_form_success: "Certificado salvo!",
        cert_suggestions: "Conclusão de curso|Participação em evento|Workshop|Bootcamp|Formação acadêmica|Idiomas",
        cert_err_image_required: "Escolha a imagem do certificado.",
        cert_err_image_invalid: "Não consegui ler esse arquivo. Use uma imagem JPG, PNG ou WebP.",
        cert_err_image_large: "A imagem é grande demais. Tente uma versão menor.",
        cert_err_required: "Preencha o nome, do que é o certificado, a instituição e a data.",
        cert_err_url: "O link de verificação precisa começar com http:// ou https://.",
        cert_err_auth: "Sua sessão expirou. Entre de novo na página de administrador.",
        cert_err_disabled: "O login do administrador não foi configurado no servidor (ADMIN_USER e ADMIN_PASSWORD_HASH).",
        cert_err_generic: "Não foi possível salvar. Tente novamente.",
        filter_cat: "Categorias",
        filter_status: "Status",
        cat_all: "Todos os livros",
        cat_fiction: "Dev. Pessoal",
        cat_other: "Outro",
        cat_eng: "Engenharia de Software",
        stat_all: "Todos os status",
        stat_read: "Lido",
        stat_reading: "Lendo",
        stat_want: "Quero Ler",
        btn_amazon: "Amazon",

        page_proj_title: "Projetos",
        page_proj_sub: "Aplicações que coloquei no ar, trabalhos para clientes e projetos de faculdade. Cada card leva ao repositório e, quando existe, à versão publicada.",
        side_cat: "Categorias",
        side_all: "Todos os projetos",
        side_front: "Frontend",
        side_back: "Backend",
        side_full: "Fullstack",
        stat_finished: "Finalizados",
        stat_prod: "Em produção",
        stat_progress: "Em andamento",

        page_blog_title: "Blog",
        page_blog_sub: "Anotações sobre arquitetura, decisões técnicas e o que aprendo construindo software de verdade.",
        toc_title: "Sumário",
        share_post: "Compartilhar este post",
        share_copied: "Link copiado para a área de transferência!",
        back_to_top: "<i class=\"fa-solid fa-arrow-up\"></i> Voltar ao topo",


        page_contact_title: "Vamos conversar?",
        page_contact_sub: "Tem um projeto em mente, uma vaga ou só quer trocar uma ideia sobre código? Manda uma mensagem que eu respondo o quanto antes.",
        form_name: "Nome",
        form_name_ph: "Seu nome",
        form_email: "Email",
        form_email_ph: "seu.email@exemplo.com",
        form_message: "Mensagem",
        form_message_ph: "Sua mensagem...",
        btn_send: "Enviar Mensagem",
        form_sending: "Enviando...",
        form_success: "Sua mensagem foi enviada com sucesso! Entrarei em contato em breve.",
        form_error: "Não foi possível conectar ao servidor.",
        form_captcha_required: "Confirme que você não é um robô.",

        tag_html: "HTML",
        tag_css: "CSS",
        tag_javascript: "JavaScript",
        tag_typescript: "TypeScript",
        tag_node: "Node.js",
        tag_express: "Express",
        tag_mongodb: "MongoDB",
        tag_react: "React.js",
        tag_next: "Next.js",
        tag_prisma: "Prisma",
        tag_tailwind: "Tailwind",
        tag_flutter: "Flutter",
        tag_dart: "Dart",
        tag_jwt: "JWT",
        tag_front_arch: "Frontend Architecture",
        tag_web_dev: "Web Development"
    },

    en: {
        nav_home: "Home",
        nav_projects: "Projects",
        nav_blog: "Blog",
        nav_books: "Books",
        nav_contact: "Contact",
        hero_desc: "Full Stack Developer. I build web applications end to end — from the interface to the database — with a focus on clean code, clear architecture, and products that actually solve the user's problem.",
        hero_location: "Rio Pomba, Minas Gerais — Brazil",
        btn_cv: "Download CV",
        btn_contact: "Contact Me",
        stats_years: "Years building software, from the front end to the database",
        stats_projects: "Projects versioned and open on my GitHub",
        stats_users: "Applications live, between client work and studies",

        exp_title: "Professional Experience",

        proj_title: "Featured Projects",
        proj_1_title: "$ CineMatch",
        proj_1_det: "App + server • Flutter and Express",
        proj_1_desc: "A \"Tinder for movies\" to decide what to watch without arguing. Two people or a group of up to ten join the same room, swipe through films, and the app shows what everyone agreed on. Individual accounts, a six-letter room code with QR Code, voting at each person's own pace, and instant matches.",
        proj_2_title: "$ Digital Menu",
        proj_2_det: "Client product • Next.js",
        proj_2_desc: "QR Code menu for burger shops, with 0-to-10 ratings given by the customers themselves. Diners point the camera and see photo, ingredients, price, and the average score from people who already ate that item. The owner tracks everything through an admin panel, with one isolated installation per restaurant.",
        proj_3_title: "$ GestorPro",
        proj_3_det: "Web and Android • React and Express",
        proj_3_desc: "Client and task management platform built to give a fast view of the operation: create, edit, and delete, plus priorities, status, and completion in a few clicks. Express API with JWT authentication, Helmet, and rate limiting; React front end with Vite, also packaged as an Android app via Capacitor.",
        proj_live: "View live",
        proj_repo: "Repository",
        proj_view: "View Project",
        proj_see_all: "See all projects",
        proj_cover_change: "Change image",
        proj_cover_reset: "Restore",
        proj_cover_reset_confirm: "Remove the uploaded image and go back to the default cover?",
        proj_loading: "Loading projects...",
        proj_empty: "No projects registered yet.",

        tech_title: "Technologies",
        tech_java: "Java",
        tech_cpp: "C++",
        tech_php: "PHP",
        tech_laravel: "Laravel",
        tech_python: "Python",
        tech_node: "Node.js",
        tech_adonis: "Adonis",
        tech_vue: "Vue.js",
        tech_typescript: "TypeScript",
        tech_react: "React.js",
        tech_next: "Next.js",
        tech_bootstrap: "Bootstrap",
        tech_tailwind: "Tailwind",
        tech_git: "Git",
        tech_github: "GitHub",
        tech_mysql: "MySQL",
        tech_postgres: "PostgreSQL",
        tech_mongo: "MongoDB",
        tech_express: "Express",
        tech_docker: "Docker",

        rec_title: "Recommendations",

        blog_title: "Latest Posts",
        home_blog_empty: "No posts published yet. The blog is under construction.",
        blog_read: "Read post",
        blog_no_date: "Date not provided",
        blog_loading: "Loading articles...",
        blog_empty: "Page under construction...",
        footer_admin: "Admin page",
        admin_panel: "Dashboard",
        blog_cat_all: "All",
        blog_cat_dica: "Tip",
        blog_cat_novidade: "News",
        blog_cat_curiosidade: "Fun fact",
        blog_error: "Could not load the posts right now.",
        post_read_minutes: "min read",
        post_views: "views",
        back_to_blog_label: "Back to Blog",
        notfound_title: "Page not found",
        notfound_text: "The address may have changed or the content was removed.",
        notfound_post_title: "Post not found",
        notfound_post_text: "This post does not exist or has not been published yet.",
        notfound_down_title: "Blog unavailable",
        notfound_down_text: "Could not load this post right now. Please try again in a moment.",
        notfound_home: "Go to home",
        notfound_blog: "See the blog",

        footer_desc: "Full Stack Developer and Computer Science student at IF Sudeste MG. I enjoy systems architecture and well-built products.",
        footer_explore: "Explore",
        footer_about: "About",
        footer_about_me: "About me",
        footer_social: "Social Media",
        footer_copy: "© 2026 Lucas Felipe Martins. All rights reserved.",

        books_title: "Books",
        books_desc: "I didn't have a reading habit and decided to change that. I created this space to track what I've read, what I'm reading, and what's still in the queue — mostly about software engineering and personal development.",
        books_loading: "Loading shelf...",
        books_empty: "No books registered yet.",

        nav_certificates: "Certificates",
        page_cert_title: "Certificates",
        page_cert_sub: "Courses, events and programs I've completed. Click a certificate to see the full image and its validation code.",
        cert_loading: "Loading certificates...",
        cert_empty: "No certificates registered yet.",
        cert_error: "Could not load the certificates.",
        cert_filter_type: "Certificate of",
        cert_all: "All",
        cert_issuer: "Issued by",
        cert_issued: "Issued on",
        cert_code: "Code",
        cert_copy: "Copy code",
        cert_copied: "Code copied!",
        cert_view: "View certificate",
        cert_verify: "Verify authenticity",
        cert_close: "Close",
        cert_delete: "Remove",
        cert_delete_confirm: "Remove the certificate \"{title}\"? This cannot be undone.",
        cert_admin_mode: "Admin mode",
        cert_admin_exit: "Exit",
        cert_add: "Add certificate",
        cert_form_title: "New certificate",
        cert_form_image: "Certificate image",
        cert_form_image_hint: "Click or drop the image here",
        cert_form_name: "Certificate name",
        cert_form_name_ph: "e.g. Node.js: REST APIs with Express",
        cert_form_subject: "Certificate of",
        cert_form_subject_ph: "e.g. Course completion",
        cert_form_issuer: "Institution",
        cert_form_issuer_ph: "e.g. Alura, Udemy",
        cert_form_date: "Issue date",
        cert_form_code: "Certificate code",
        cert_form_code_ph: "e.g. 3f1c-a9b2-77de",
        cert_form_url: "Verification link",
        cert_form_url_ph: "https://",
        cert_form_optional: "(optional)",
        cert_form_cancel: "Cancel",
        cert_form_save: "Save certificate",
        cert_form_saving: "Saving...",
        cert_form_success: "Certificate saved!",
        cert_suggestions: "Course completion|Event participation|Workshop|Bootcamp|Academic degree|Languages",
        cert_err_image_required: "Choose the certificate image.",
        cert_err_image_invalid: "Couldn't read that file. Use a JPG, PNG or WebP image.",
        cert_err_image_large: "The image is too large. Try a smaller version.",
        cert_err_required: "Fill in the name, what the certificate is for, the institution and the date.",
        cert_err_url: "The verification link must start with http:// or https://.",
        cert_err_auth: "Your session has expired. Sign in again on the admin page.",
        cert_err_disabled: "Admin login is not configured on the server (ADMIN_USER and ADMIN_PASSWORD_HASH).",
        cert_err_generic: "Could not save. Please try again.",
        filter_cat: "Categories",
        filter_status: "Status",
        cat_all: "All books",
        cat_fiction: "Personal Dev.",
        cat_other: "Other",
        cat_eng: "Software Engineering",
        stat_all: "All statuses",
        stat_read: "Read",
        stat_reading: "Reading",
        stat_want: "Want to Read",
        btn_amazon: "Amazon",

        page_proj_title: "Projects",
        page_proj_sub: "Applications I put into production, client work, and university projects. Each card links to the repository and, when it exists, to the published version.",
        side_cat: "Categories",
        side_all: "All projects",
        side_front: "Frontend",
        side_back: "Backend",
        side_full: "Fullstack",
        stat_finished: "Finished",
        stat_prod: "In production",
        stat_progress: "In progress",

        page_blog_title: "Blog",
        page_blog_sub: "Notes on architecture, technical decisions, and what I learn building real software.",
        toc_title: "Contents",
        share_post: "Share this post",
        share_copied: "Link copied to clipboard!",
        back_to_top: "<i class=\"fa-solid fa-arrow-up\"></i> Back to top",


        page_contact_title: "Let's talk?",
        page_contact_sub: "Have a project in mind, a job opening, or just want to talk about code? Send me a message and I'll reply as soon as I can.",
        form_name: "Name",
        form_name_ph: "Your name",
        form_email: "Email",
        form_email_ph: "your.email@example.com",
        form_message: "Message",
        form_message_ph: "Your message...",
        btn_send: "Send Message",
        form_sending: "Sending...",
        form_success: "Your message was sent successfully! I'll get back to you soon.",
        form_error: "Could not reach the server.",
        form_captcha_required: "Please confirm you're not a robot.",

        tag_html: "HTML",
        tag_css: "CSS",
        tag_javascript: "JavaScript",
        tag_typescript: "TypeScript",
        tag_node: "Node.js",
        tag_express: "Express",
        tag_mongodb: "MongoDB",
        tag_react: "React.js",
        tag_next: "Next.js",
        tag_prisma: "Prisma",
        tag_tailwind: "Tailwind",
        tag_flutter: "Flutter",
        tag_dart: "Dart",
        tag_jwt: "JWT",
        tag_front_arch: "Frontend Architecture",
        tag_web_dev: "Web Development"
    }
};

const readStoredLang = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === 'en' || stored === 'pt' ? stored : DEFAULT_LANG;
    } catch (error) {
        return DEFAULT_LANG;
    }
};

const storeLang = (lang) => {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
        /* localStorage indisponível: o idioma vale só para esta página */
    }
};

let currentLang = DEFAULT_LANG;

export const getLanguage = () => currentLang;

export const t = (key, fallback = '') => translations[currentLang]?.[key] ?? translations[DEFAULT_LANG]?.[key] ?? fallback;

// Atributos que também são traduzidos: data-i18n-placeholder, data-i18n-title e
// data-i18n-aria (aria-label). Eles não podem ir por innerHTML como o texto.
const TRANSLATED_ATTRIBUTES = [
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-title', 'title'],
    ['data-i18n-aria', 'aria-label']
];

const updatePlaceholders = (lang, root) => {
    TRANSLATED_ATTRIBUTES.forEach(([dataAttribute, targetAttribute]) => {
        root.querySelectorAll(`[${dataAttribute}]`).forEach((element) => {
            const value = translations[lang][element.getAttribute(dataAttribute)];
            if (value) {
                element.setAttribute(targetAttribute, value);
            }
        });
    });
};

/**
 * Conteúdo que vem do banco (ex.: projetos da home) traz o inglês no próprio
 * elemento, em data-en. O português original é guardado em data-pt na primeira
 * troca, para poder voltar.
 */
const applyInlineTranslations = (lang, root) => {
    root.querySelectorAll('[data-en]').forEach((element) => {
        if (element.dataset.pt === undefined) {
            element.dataset.pt = element.textContent;
        }
        element.textContent = lang === 'en' ? element.dataset.en : element.dataset.pt;
    });
};

/**
 * Aplica as traduções no documento (ou apenas em um trecho recém-renderizado).
 */
export const applyTranslations = (lang = currentLang, root = document) => {
    const safeLang = translations[lang] ? lang : DEFAULT_LANG;
    currentLang = safeLang;

    root.querySelectorAll('[data-i18n]').forEach((element) => {
        const key = element.getAttribute('data-i18n');
        const value = translations[safeLang][key];
        if (value) {
            element.innerHTML = value;
        }
    });

    updatePlaceholders(safeLang, root);
    applyInlineTranslations(safeLang, root);
    document.documentElement.setAttribute('lang', safeLang === 'en' ? 'en' : 'pt-BR');
};

const updateLangButton = (langBtn, lang) => {
    if (!langBtn) return;
    langBtn.innerHTML = lang === 'en'
        ? '<span>EN</span> English <i class="fa-solid fa-chevron-down"></i>'
        : '<span>BR</span> Português <i class="fa-solid fa-chevron-down"></i>';
};

const markActiveItem = (items, lang) => {
    items.forEach((item) => {
        const itemLang = item.textContent.includes('English') ? 'en' : 'pt';
        item.classList.toggle('active', itemLang === lang);
    });
};

export const setLanguage = (lang, { persist = true } = {}) => {
    const safeLang = translations[lang] ? lang : DEFAULT_LANG;

    applyTranslations(safeLang);
    updateLangButton(document.getElementById('lang-btn'), safeLang);
    markActiveItem(document.querySelectorAll('.dropdown-item'), safeLang);

    if (persist) {
        storeLang(safeLang);
    }

    // Conteúdo montado em JavaScript (datas, filtros) escuta isto para se refazer.
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: safeLang } }));
};

export const initTranslations = () => {
    const dropdown = document.querySelector('.dropdown');
    const langBtn = document.getElementById('lang-btn');
    const dropdownItems = document.querySelectorAll('.dropdown-item');

    // O idioma salvo precisa valer mesmo nas páginas sem o seletor.
    setLanguage(readStoredLang(), { persist: false });

    if (!dropdown || !langBtn || dropdownItems.length === 0) return;

    langBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        dropdown.classList.toggle('open');
    });

    document.addEventListener('click', (event) => {
        if (!dropdown.contains(event.target)) {
            dropdown.classList.remove('open');
        }
    });

    dropdownItems.forEach((item) => {
        item.addEventListener('click', (event) => {
            event.preventDefault();
            setLanguage(item.textContent.includes('English') ? 'en' : 'pt');
            dropdown.classList.remove('open');
        });
    });
};
