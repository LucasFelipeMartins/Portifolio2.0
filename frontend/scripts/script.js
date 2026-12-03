import { initTranslations, applyTranslations, getLanguage, t } from '/components/i18n.js';
import { contactService } from '/services/contactService.js';
import { analyticsService } from '/services/analyticsService.js';
import { projectsService } from '/services/projectsService.js';
import { postsService } from '/services/postsService.js';
import { booksService } from '/services/booksService.js';
import { escapeHtml, safeUrl } from '/components/html.js';
import { initCertificatesPage } from '/components/certificates.js';
import { initAdminMode } from '/components/adminMode.js';
import { enhanceProjectCovers } from '/components/projectImageAdmin.js';

const MOBILE_QUERY = '(max-width: 768px)';

/** Reaplica as traduções em um trecho que acabou de ser renderizado. */
const translateWithin = (root) => applyTranslations(getLanguage(), root);

const initThemeToggle = () => {
    const toggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    const syncIcon = (theme) => {
        const icon = toggle?.querySelector('i');
        if (!icon) return;
        icon.classList.toggle('fa-sun', theme === 'light');
        icon.classList.toggle('fa-moon', theme !== 'light');
    };

    const setTheme = (theme) => {
        htmlElement.setAttribute('data-theme', theme);
        syncIcon(theme);
        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            /* localStorage indisponível: o tema vale só para esta página */
        }
    };

    // O tema salvo já foi aplicado no <head>; aqui só alinhamos o ícone.
    syncIcon(htmlElement.getAttribute('data-theme'));

    if (!toggle) return;

    toggle.addEventListener('click', () => {
        const nextTheme = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        setTheme(nextTheme);
    });
};

const initHeaderScroll = () => {
    const header = document.getElementById('main-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
};

/**
 * No mobile o seletor de tema, o de idioma e as redes sociais ficam dentro do
 * menu — no desktop voltam para a barra superior.
 */
const initResponsiveNavActions = () => {
    const navLinks = document.querySelector('.nav-links');
    const navActions = document.querySelector('.nav-actions');
    if (!navLinks || !navActions) return;

    const desktopParent = navActions.parentElement;
    const desktopAnchor = navActions.nextElementSibling;
    const mobileQuery = window.matchMedia(MOBILE_QUERY);

    const sync = () => {
        if (mobileQuery.matches) {
            if (navActions.parentElement !== navLinks) {
                navLinks.appendChild(navActions);
            }
            return;
        }

        if (navActions.parentElement !== desktopParent) {
            desktopParent.insertBefore(navActions, desktopAnchor);
        }
    };

    sync();

    if (typeof mobileQuery.addEventListener === 'function') {
        mobileQuery.addEventListener('change', sync);
    } else if (typeof mobileQuery.addListener === 'function') {
        mobileQuery.addListener(sync);
    }
};

const initMobileMenu = () => {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (!mobileBtn || !navLinks) return;

    const overlay = document.getElementById('mobile-overlay');
    const icon = mobileBtn.querySelector('i');

    const setMenuState = (isOpen) => {
        navLinks.classList.toggle('nav-active', isOpen);
        overlay?.classList.toggle('active', isOpen);
        document.body.classList.toggle('menu-open', isOpen);
        mobileBtn.setAttribute('aria-expanded', String(isOpen));

        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-xmark', isOpen);
        }

        if (!isOpen) {
            document.querySelector('.dropdown')?.classList.remove('open');
        }
    };

    const closeMenu = () => setMenuState(false);

    mobileBtn.setAttribute('aria-controls', 'main-header');
    mobileBtn.setAttribute('aria-expanded', 'false');

    mobileBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setMenuState(!navLinks.classList.contains('nav-active'));
    });

    overlay?.addEventListener('click', closeMenu);

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            // Os itens do dropdown de idioma não navegam, então não fecham o menu.
            if (link.classList.contains('dropdown-item')) return;
            closeMenu();
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMenu();
        }
    });

    window.matchMedia(MOBILE_QUERY).addEventListener?.('change', (event) => {
        if (!event.matches) closeMenu();
    });
};

const initScrollReveal = () => {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    if (!('IntersectionObserver' in window)) {
        reveals.forEach((element) => element.classList.add('active'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -100px 0px' });

    reveals.forEach((element) => observer.observe(element));
};

const initExperienceAccordion = () => {
    document.querySelectorAll('.exp-header-title').forEach((header) => {
        header.addEventListener('click', () => {
            header.classList.toggle('active');
            const details = header.nextElementSibling;
            if (details && details.classList.contains('exp-details')) {
                details.classList.toggle('open');
            }
        });
    });
};

const initShareButtons = () => {
    const shareSection = document.querySelector('.share-section');
    if (!shareSection) return;

    const pageUrl = window.location.href;
    const pageTitle = document.querySelector('.article-title')?.textContent?.trim() || document.title;

    shareSection.querySelectorAll('.btn-share').forEach((button) => {
        button.addEventListener('click', () => {
            const iconClass = button.querySelector('i')?.className || '';

            if (iconClass.includes('linkedin')) {
                window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`, '_blank', 'noopener');
                return;
            }

            if (iconClass.includes('twitter') || iconClass.includes('x-twitter')) {
                window.open(`https://x.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(pageTitle)}`, '_blank', 'noopener');
                return;
            }

            navigator.clipboard?.writeText(pageUrl).then(() => alert(t('share_copied', 'Link copiado!')));
        });
    });
};

const captchaState = {
    widgetId: null,
    tokenInput: null
};

const getCaptchaInput = () => {
    if (!captchaState.tokenInput) {
        captchaState.tokenInput = document.getElementById('captchaToken');
    }
    return captchaState.tokenInput;
};

const setCaptchaToken = (token) => {
    const input = getCaptchaInput();
    if (input) {
        input.value = token;
    }
};

const resetContactCaptcha = () => {
    setCaptchaToken('');
    if (typeof window.grecaptcha !== 'undefined' && captchaState.widgetId !== null) {
        window.grecaptcha.reset(captchaState.widgetId);
    }
};

const bootstrapContactCaptcha = () => {
    if (typeof window.grecaptcha === 'undefined' || captchaState.widgetId !== null) {
        return;
    }

    const container = document.getElementById('contactCaptcha');
    const siteKey = window.__CONTACT_CAPTCHA_SITE_KEY || '';
    if (!container || !siteKey) {
        return;
    }

    captchaState.widgetId = window.grecaptcha.render(container, {
        sitekey: siteKey,
        callback: (token) => setCaptchaToken(token || ''),
        'expired-callback': () => resetContactCaptcha()
    });
};

window.__bootstrapContactCaptcha = () => {
    bootstrapContactCaptcha();
};

if (window.__contactCaptchaReady) {
    window.__bootstrapContactCaptcha();
}

window.resetContactCaptcha = resetContactCaptcha;

const initContactForm = () => {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = contactForm.querySelector('button[type="submit"]');
        if (!submitButton) return;

        const originalLabel = submitButton.innerHTML;

        // form.name devolve o atributo name do <form>, não o campo. Por isso os
        // campos são lidos pelo id — era o que deixava o nome sempre vazio.
        const formData = {
            name: contactForm.querySelector('#name')?.value.trim() || '',
            email: contactForm.querySelector('#email')?.value.trim() || '',
            message: contactForm.querySelector('#message')?.value.trim() || '',
            captchaToken: getCaptchaInput()?.value.trim() || ''
        };

        if (!formData.captchaToken) {
            alert(t('form_captcha_required', 'Confirme que você não é um robô.'));
            return;
        }

        submitButton.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${t('form_sending', 'Enviando...')}`;
        submitButton.disabled = true;

        try {
            await contactService.sendMessage(formData);
            alert(t('form_success', 'Sua mensagem foi enviada com sucesso!'));
            contactForm.reset();
            window.resetContactCaptcha?.();
        } catch (error) {
            console.error('Erro na requisição:', error);
            alert(error.message || t('form_error', 'Não foi possível conectar ao servidor.'));
            window.resetContactCaptcha?.();
        } finally {
            submitButton.innerHTML = originalLabel;
            submitButton.disabled = false;
        }
    });
};

const projectFilterState = {
    category: 'all',
    status: 'all'
};

const applyProjectFilters = () => {
    const cards = document.querySelectorAll('.page-projetos .project-card-full');
    if (!cards.length) return;

    cards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category') || 'all';
        const cardStatus = card.getAttribute('data-status') || 'all';
        const matchesCategory = projectFilterState.category === 'all' || cardCategory === projectFilterState.category;
        const matchesStatus = projectFilterState.status === 'all' || cardStatus === projectFilterState.status;
        const isVisible = matchesCategory && matchesStatus;

        if (isVisible) {
            card.style.display = 'flex';
            requestAnimationFrame(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
            });
        } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
};

const setupProjectFilterEventListeners = () => {
    const projectPage = document.querySelector('.page-projetos');
    if (!projectPage || projectPage.dataset.filtersReady === 'true') return;

    const pills = projectPage.querySelectorAll('.filter-pill');
    if (!pills.length) return;

    projectPage.dataset.filtersReady = 'true';

    pills.forEach((pill) => {
        pill.addEventListener('click', (event) => {
            event.preventDefault();

            const group = pill.closest('.filter-group');
            if (!group) return;

            group.querySelectorAll('.filter-pill').forEach((btn) => btn.classList.remove('active'));
            pill.classList.add('active');

            const headingKey = group.querySelector('h4')?.getAttribute('data-i18n');
            const value = pill.getAttribute('data-filter') || 'all';

            if (headingKey === 'side_cat' || headingKey === 'filter_cat') {
                projectFilterState.category = value;
            } else {
                projectFilterState.status = value;
            }

            applyProjectFilters();
        });
    });

    applyProjectFilters();
};

const buildProjectPreview = (project, slug) => {
    const image = safeUrl(project.image);

    if (image) {
        return `
                    <div class="project-cover">
                        <img src="${image}" alt="${escapeHtml(project.title)}" loading="lazy">
                    </div>`;
    }

    const tags = Array.isArray(project.tags) ? project.tags : [];
    return `
                    <div class="terminal-mockup">
                        <div class="terminal-header">
                            <span class="dot close"></span><span class="dot minimize"></span><span class="dot expand"></span>
                        </div>
                        <div class="terminal-body">
                            <div class="cmd"><span class="prompt">~/projects/</span><span class="command">${escapeHtml(slug)}</span></div>
                            <div class="tech-list"># stack tecnológica: <br> ${escapeHtml(tags.join(' · '))}</div>
                        </div>
                    </div>`;
};

const loadProjects = async () => {
    const projectsGrid = document.getElementById('projects-grid-main');
    if (!projectsGrid) return;

    try {
        projectsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">${escapeHtml(t('proj_loading', 'Carregando projetos...'))}</p>`;
        const projects = await projectsService.fetchAll();

        projectsGrid.innerHTML = '';

        if (!projects.length) {
            projectsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">${escapeHtml(t('proj_empty', 'Nenhum projeto cadastrado ainda.'))}</p>`;
            return;
        }

        projects.forEach((proj) => {
            const tagsArray = Array.isArray(proj.tags) ? proj.tags : [];
            const tagsHTML = tagsArray
                .map((tag) => `<span class="tag" style="background: var(--primary); color: #fff; border: none;">${escapeHtml(tag)}</span>`)
                .join('');

            const slug = (proj.title || 'projeto').toLowerCase().replace(/\s+/g, '-');
            const repoUrl = safeUrl(proj.repo_url);
            const liveUrl = safeUrl(proj.live_url);

            const linksHTML = [
                liveUrl && `<a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-link-project">
                            <span data-i18n="proj_live">Ver ao vivo</span> <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>`,
                repoUrl && `<a href="${repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-link-project btn-link-ghost">
                            <span data-i18n="proj_repo">Repositório</span> <i class="fa-brands fa-github"></i>
                        </a>`
            ].filter(Boolean).join('\n');

            // Só projetos do banco (com id) podem trocar de capa no modo administrador.
            const imageEndpoint = proj.id ? ` data-image-endpoint="/api/projects/${escapeHtml(encodeURIComponent(proj.id))}/image" data-has-upload="${proj.hasUploadedImage ? 'true' : 'false'}"` : '';

            const cardHTML = `
                <div class="project-card-full reveal active" data-category="${escapeHtml(proj.category || 'all')}" data-status="${escapeHtml(proj.status || 'all')}"${imageEndpoint}>
                    ${buildProjectPreview(proj, slug)}
                    <div class="project-info">
                        <h3>${escapeHtml(proj.title)}</h3>
                        ${proj.date ? `<span class="project-date">${escapeHtml(proj.date)}</span>` : ''}
                        <div class="tags" style="margin-bottom: 15px; display: flex; gap: 5px; flex-wrap: wrap;">${tagsHTML}</div>
                        <p class="project-desc"${enAttr(proj.description_en)}>${escapeHtml(proj.description)}</p>
                        <div class="project-links">${linksHTML}</div>
                    </div>
                </div>`;

            projectsGrid.insertAdjacentHTML('beforeend', cardHTML);
        });

        translateWithin(projectsGrid);
        enhanceProjectCovers(projectsGrid);
        setupProjectFilterEventListeners();
        applyProjectFilters();
    } catch (error) {
        projectsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #ff4444;">Erro na API: ${escapeHtml(error.message)}</p>`;
    }
};

const BLOG_CATEGORIES = [
    { value: 'dica', label: 'Dica' },
    { value: 'novidade', label: 'Novidade' },
    { value: 'curiosidade', label: 'Curiosidade' }
];

const blogState = {
    posts: [],
    category: 'all'
};

/** Atributo data-en só quando existe tradução (senão o texto sumiria em inglês). */
const enAttr = (value) => (value ? ` data-en="${escapeHtml(value)}"` : '');

const dateLocale = () => (getLanguage() === 'en' ? 'en-US' : 'pt-BR');

// publishedAt chega como AAAA-MM-DD; em UTC para não voltar um dia no Brasil.
const formatIsoDate = (iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) => {
    const date = new Date(`${iso}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(dateLocale(), { ...options, timeZone: 'UTC' });
};

const postDateLabel = (post) => (post.publishedAt && formatIsoDate(post.publishedAt))
    || post.date
    || t('blog_no_date', 'Data não informada');

const categoryBadge = (category) => {
    const info = BLOG_CATEGORIES.find((item) => item.value === category);
    if (!info) return '';
    return `<span class="post-category post-category-${info.value}" data-i18n="blog_cat_${info.value}">${escapeHtml(t(`blog_cat_${info.value}`, info.label))}</span>`;
};

const postLinkAttrs = (post) => {
    const href = safeUrl(post.href) || '#';
    return post.external ? `href="${href}" target="_blank" rel="noopener noreferrer"` : `href="${href}"`;
};

const readTimeLabel = (post) => (post.readMinutes ? `${post.readMinutes} min` : (post.read_time || '3 min'));

const renderBlogCard = (post) => {
    const tagsHTML = (post.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('');
    const cover = safeUrl(post.cover);

    return `
        <article class="blog-card reveal active" data-id="${escapeHtml(post.id)}" data-category="${escapeHtml(post.category || '')}" data-external="${post.external ? 'true' : 'false'}">
            <a ${postLinkAttrs(post)} class="blog-card-link">
                ${cover ? `<div class="blog-card-cover"><img src="${cover}" alt="" loading="lazy"></div>` : ''}
                <div class="blog-meta">
                    ${categoryBadge(post.category)}
                    <span class="blog-date"><i class="fa-regular fa-calendar"></i> ${escapeHtml(postDateLabel(post))}</span>
                </div>
                <h2 class="blog-title"${enAttr(post.title_en)}>${escapeHtml(post.title)}</h2>
                <p class="blog-desc"${enAttr(post.description_en)}>${escapeHtml(post.description)}</p>
                <div class="blog-footer-meta">
                    <div class="tags">${tagsHTML}</div>
                    <div class="blog-stats">
                        <span><i class="fa-regular fa-clock"></i> ${escapeHtml(readTimeLabel(post))}</span>
                        <span class="view-count"><i class="fa-regular fa-eye"></i> ${escapeHtml(post.views || 0)}</span>
                    </div>
                </div>
            </a>
        </article>`;
};

const renderBlogFilters = () => {
    const filters = document.getElementById('blog-filters');
    if (!filters) return;

    const used = BLOG_CATEGORIES.filter((category) => blogState.posts.some((post) => post.category === category.value));
    // Com uma categoria só (ou nenhuma), filtrar não ajuda.
    filters.hidden = used.length < 2;
    if (filters.hidden) {
        blogState.category = 'all';
        return;
    }

    if (blogState.category !== 'all' && !used.some((category) => category.value === blogState.category)) {
        blogState.category = 'all';
    }

    const pill = (value, key, label) => `
        <button type="button" class="filter-pill${blogState.category === value ? ' active' : ''}" data-blog-filter="${value}" aria-pressed="${blogState.category === value}">
            <span data-i18n="${key}">${escapeHtml(t(key, label))}</span>
        </button>`;

    filters.innerHTML = `<div class="filter-pills">${pill('all', 'blog_cat_all', 'Todos')}${used.map((category) => pill(category.value, `blog_cat_${category.value}`, category.label)).join('')}</div>`;
};

const renderBlogList = () => {
    const blogContainer = document.getElementById('blog-container');
    if (!blogContainer) return;

    renderBlogFilters();

    const visible = blogState.category === 'all'
        ? blogState.posts
        : blogState.posts.filter((post) => post.category === blogState.category);

    blogContainer.innerHTML = visible.map(renderBlogCard).join('');
    translateWithin(blogContainer);
};

const renderHomeLatestPost = (homeLatestPost) => {
    const latest = blogState.posts[0];
    if (!latest) return;

    homeLatestPost.innerHTML = `
        <div class="blog-meta">
            ${categoryBadge(latest.category)}
            <span class="exp-date">${escapeHtml(postDateLabel(latest))}</span>
        </div>
        <h3 style="font-size: 1.1rem; color: var(--text-light);"${enAttr(latest.title_en)}>${escapeHtml(latest.title)}</h3>
        <a ${postLinkAttrs(latest)} class="btn-link-project">
            <span data-i18n="blog_read">Ler post</span> <i class="fa-solid fa-arrow-right"></i>
        </a>
    `;
    translateWithin(homeLatestPost);
};

let blogListenersReady = false;

const setupBlogListeners = () => {
    if (blogListenersReady) return;
    blogListenersReady = true;

    document.addEventListener('click', (event) => {
        const pill = event.target.closest('[data-blog-filter]');
        if (pill) {
            event.preventDefault();
            blogState.category = pill.dataset.blogFilter || 'all';
            renderBlogList();
            return;
        }

        // Posts com página própria contam a visita na página; os externos, aqui.
        const card = event.target.closest('.blog-card[data-external="true"]');
        if (card?.dataset.id) postsService.incrementView(card.dataset.id);
    });

    // Datas e filtros são montados em JavaScript: refaz no idioma novo.
    document.addEventListener('languagechange', () => {
        if (!blogState.posts.length) return;
        renderBlogList();
        const homeLatestPost = document.getElementById('home-latest-post');
        if (homeLatestPost) renderHomeLatestPost(homeLatestPost);
    });
};

const loadBlogPosts = async () => {
    const blogContainer = document.getElementById('blog-container');
    const homeLatestPost = document.getElementById('home-latest-post');
    if (!blogContainer && !homeLatestPost) return;

    const renderHomeEmptyState = () => {
        if (homeLatestPost) {
            homeLatestPost.innerHTML = `<p class="exp-date" data-i18n="home_blog_empty">${escapeHtml(t('home_blog_empty', 'O blog está em construção.'))}</p>`;
            translateWithin(homeLatestPost);
        }
    };

    try {
        if (blogContainer) {
            blogContainer.innerHTML = `<p style="text-align: center; color: var(--text-muted);">${escapeHtml(t('blog_loading', 'Carregando...'))}</p>`;
        }

        const posts = await postsService.fetchAll();
        blogState.posts = Array.isArray(posts) ? posts : [];

        if (!blogState.posts.length) {
            if (blogContainer) {
                blogContainer.innerHTML = `<p style="text-align: center; color: var(--text-muted);">${escapeHtml(t('blog_empty', 'Página em construção...'))}</p>`;
            }
            renderHomeEmptyState();
            return;
        }

        setupBlogListeners();
        if (homeLatestPost) renderHomeLatestPost(homeLatestPost);
        renderBlogList();
    } catch (error) {
        console.error('Erro ao carregar blog:', error);
        if (blogContainer) {
            blogContainer.innerHTML = `<p style="text-align: center; color: var(--text-muted);">${escapeHtml(t('blog_error', 'Não foi possível carregar os posts agora.'))}</p>`;
        }
        renderHomeEmptyState();
    }
};

/**
 * Página /blog/<slug>: o servidor manda o texto nos dois idiomas e aqui só
 * mostramos o certo. A visita conta uma vez por sessão.
 */
const initPostPage = () => {
    const article = document.getElementById('post-article');
    if (!article) return;

    const syncLanguage = () => {
        const lang = getLanguage();
        // Cada grupo (texto, sumário) troca só se tiver a versão no idioma escolhido.
        const groups = new Map();
        document.querySelectorAll('[data-lang-content]').forEach((element) => {
            const parent = element.parentElement;
            if (!groups.has(parent)) groups.set(parent, []);
            groups.get(parent).push(element);
        });

        groups.forEach((elements) => {
            const target = elements.some((element) => element.dataset.langContent === lang) ? lang : 'pt';
            elements.forEach((element) => {
                element.hidden = element.dataset.langContent !== target;
            });
        });

        document.querySelectorAll('[data-date]').forEach((element) => {
            const label = formatIsoDate(element.dataset.date, { day: 'numeric', month: 'long', year: 'numeric' });
            if (label) element.textContent = label;
        });
    };

    syncLanguage();
    document.addEventListener('languagechange', syncLanguage);

    const postId = article.dataset.postId;
    if (!postId) return;

    const storageKey = `post-viewed-${postId}`;
    try {
        if (sessionStorage.getItem(storageKey)) return;
        sessionStorage.setItem(storageKey, '1');
    } catch (error) {
        /* sessionStorage indisponível: conta a visita mesmo assim */
    }

    postsService.incrementView(postId);
    const counter = document.getElementById('post-views');
    if (counter) counter.textContent = String((Number.parseInt(counter.textContent, 10) || 0) + 1);
};

const initBookFilters = () => {
    const booksGrid = document.getElementById('books-grid');
    if (!booksGrid) return;

    const filtersSection = booksGrid.closest('main')?.querySelector('.filters-section');
    if (!filtersSection || filtersSection.dataset.filtersReady === 'true') return;

    filtersSection.dataset.filtersReady = 'true';

    let activeCategory = 'all';
    let activeStatus = 'all';

    const applyFilters = () => {
        document.querySelectorAll('.book-card').forEach((card) => {
            const cardCategory = card.getAttribute('data-category') || 'all';
            const cardStatus = card.getAttribute('data-status') || 'all';
            const matchesCategory = activeCategory === 'all' || cardCategory === activeCategory;
            const matchesStatus = activeStatus === 'all' || cardStatus === activeStatus;

            if (matchesCategory && matchesStatus) {
                card.style.display = 'block';
                requestAnimationFrame(() => {
                    card.style.opacity = '1';
                });
            } else {
                card.style.opacity = '0';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    };

    filtersSection.querySelectorAll('.filter-pill').forEach((pill) => {
        pill.addEventListener('click', (event) => {
            event.preventDefault();
            const group = pill.closest('.filter-group');
            if (!group) return;

            group.querySelectorAll('.filter-pill').forEach((btn) => btn.classList.remove('active'));
            pill.classList.add('active');

            const headingKey = group.querySelector('h4')?.getAttribute('data-i18n');
            const value = pill.getAttribute('data-filter') || 'all';

            if (headingKey === 'filter_cat') {
                activeCategory = value;
            } else {
                activeStatus = value;
            }

            applyFilters();
        });
    });

    applyFilters();
};

const loadBooks = async () => {
    const booksGrid = document.getElementById('books-grid');
    if (!booksGrid) return;

    try {
        booksGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">${escapeHtml(t('books_loading', 'Carregando estante...'))}</p>`;
        const books = await booksService.fetchAll();

        booksGrid.innerHTML = '';

        if (!books.length) {
            booksGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">${escapeHtml(t('books_empty', 'Nenhum livro cadastrado ainda.'))}</p>`;
            initBookFilters();
            return;
        }

        books.forEach((book) => {
            const statusMap = {
                lido: { label: t('stat_read', 'Lido'), className: 'status-lido' },
                lendo: { label: t('stat_reading', 'Lendo'), className: 'status-lendo' },
                quero: { label: t('stat_want', 'Quero Ler'), className: 'status-quero' }
            };

            const statusInfo = statusMap[book.status] || { label: book.status || '', className: '' };
            const cover = safeUrl(book.image);
            const amazonLink = safeUrl(book.amazon_link);

            const bookHTML = `
                <div class="book-card card-animated" data-category="${escapeHtml(book.category || 'all')}" data-status="${escapeHtml(book.status || 'all')}">
                    <div class="book-cover">
                        ${cover ? `<img src="${cover}" alt="${escapeHtml(book.title)}" loading="lazy">` : ''}
                    </div>
                    <div class="book-info">
                        <h3>${escapeHtml(book.title)}</h3>
                        <p class="book-author">${escapeHtml(book.author)}</p>
                        <div class="book-tags">
                            <span class="tag">${escapeHtml(book.category || '')}</span>
                            <span class="tag tag-status ${statusInfo.className}">${escapeHtml(statusInfo.label)}</span>
                        </div>
                        ${amazonLink ? `<a href="${amazonLink}" target="_blank" rel="noopener noreferrer" class="btn btn-outline book-btn">
                            <i class="fa-brands fa-amazon"></i> <span data-i18n="btn_amazon">Amazon</span>
                        </a>` : ''}
                    </div>
                </div>
            `;

            booksGrid.insertAdjacentHTML('beforeend', bookHTML);
        });

        translateWithin(booksGrid);
        initBookFilters();
    } catch (error) {
        console.error('Erro ao carregar livros:', error);
        booksGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #ff4444;">Erro ao carregar livros: ${escapeHtml(error.message)}</p>`;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initAdminMode();
    initTranslations();
    initThemeToggle();
    initHeaderScroll();
    initResponsiveNavActions();
    initMobileMenu();
    initScrollReveal();
    initExperienceAccordion();
    enhanceProjectCovers();
    initShareButtons();
    initPostPage();
    initContactForm();
    loadProjects();
    loadBlogPosts();
    loadBooks();
    initCertificatesPage();
    analyticsService.trackVisit();
});
