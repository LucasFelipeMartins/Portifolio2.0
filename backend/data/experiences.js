/**
 * Linha do tempo "Experiências Profissionais" da home.
 *
 * Usada como reserva quando a coleção experiences está vazia ou o banco não
 * responde, e como o conteúdo que o botão "Importar conteúdo atual" do painel
 * /admin grava no MongoDB. Depois disso, edite pelo painel.
 */
module.exports = [
    {
        order: 1,
        title: "Desenvolvedor Full Stack",
        title_en: "Full Stack Developer",
        subtitle: "Projetos para clientes · Freelancer",
        subtitle_en: "Client projects · Freelancer",
        dateRange: "2026 - atual",
        dateRange_en: "2026 - present",
        duration: "Em andamento",
        duration_en: "Ongoing",
        nodeIcon: "fa-solid fa-briefcase",
        bullets: [
            "Cardápio digital por QR Code com avaliações dos próprios clientes e painel administrativo para o dono do estabelecimento.",
            "Vitrine de produtos que fecha a venda pelo WhatsApp, com gestão de coleções, estoque e aviso de novidades.",
            "Site institucional do Grupo NORP, servido por um backend Express em TypeScript publicado como função serverless.",
            "Cada cliente roda a própria instalação, com banco de dados e credenciais isolados."
        ],
        bullets_en: [
            "QR Code digital menu with ratings from the customers themselves and an admin panel for the owner.",
            "Product showcase that closes the sale over WhatsApp, with collection, stock, and new-arrival alerts.",
            "Grupo NORP institutional website, served by an Express backend in TypeScript deployed as a serverless function.",
            "Each client runs their own installation, with an isolated database and credentials."
        ],
        tags: [
            "Next.js",
            "TypeScript",
            "Prisma",
            "MongoDB",
            "Tailwind",
            "Vercel"
        ]
    },
    {
        order: 2,
        title: "Desenvolvedor Full Stack",
        title_en: "Full Stack Developer",
        subtitle: "EMCOMP · Empresa Júnior do IF Sudeste MG",
        subtitle_en: "EMCOMP · Junior Enterprise at IF Sudeste MG",
        dateRange: "2025 - atual",
        dateRange_en: "2025 - present",
        duration: "Em andamento",
        duration_en: "Ongoing",
        nodeIcon: "fa-solid fa-code",
        bullets: [
            "Loja virtual de roupas com foco na experiência do usuário e na gestão completa do sistema.",
            "Front-end em React.js com TailwindCSS, entregando uma interface responsiva e moderna.",
            "APIs REST em Node.js e Adonis, integradas ao banco PostgreSQL.",
            "Cadastro de clientes, login, carrinho de compras e filtros por categoria, preço e tamanho."
        ],
        bullets_en: [
            "Online clothing store focused on user experience and full system management.",
            "Front end in React.js with TailwindCSS, delivering a responsive and modern interface.",
            "REST APIs in Node.js and Adonis, integrated with a PostgreSQL database.",
            "Customer registration, login, shopping cart, and filters by category, price, and size."
        ],
        tags: [
            "React.js",
            "TailwindCSS",
            "Node.js",
            "Adonis",
            "PostgreSQL"
        ]
    },
    {
        order: 3,
        title: "Engenharia de Software",
        title_en: "Software Engineering",
        subtitle: "TCC · Plataforma Ryse (saúde, nutrição e treino)",
        subtitle_en: "Capstone project · Ryse platform (health, nutrition, training)",
        dateRange: "2026 - atual",
        dateRange_en: "2026 - present",
        duration: "Em andamento",
        duration_en: "Ongoing",
        nodeIcon: "fa-solid fa-diagram-project",
        bullets: [
            "Modelagem de uma plataforma que unifica exames médicos, planos nutricionais e fichas de treino.",
            "Diagramas de classes, casos de uso, atividades, máquina de estados e implantação.",
            "Arquitetura híbrida: um motor de regras de IA gera a pré-análise e o profissional humano valida.",
            "Protótipos de interface e relatórios de estimativa de esforço e tamanho do software."
        ],
        bullets_en: [
            "Modeling of a platform that unifies medical exams, nutrition plans, and training routines.",
            "Class, use case, activity, state machine, and deployment diagrams.",
            "Hybrid architecture: an AI rules engine drafts the pre-analysis and a human professional validates it.",
            "Interface prototypes and reports estimating software effort and size."
        ],
        tags: [
            "UML",
            "Arquitetura de Software",
            "UI/UX",
            "Métricas de Software"
        ]
    },
    {
        order: 4,
        title: "Desenvolvedor Full Stack",
        title_en: "Full Stack Developer",
        subtitle: "Ateliê Artesanal · Freelancer",
        subtitle_en: "Handcrafted Atelier · Freelancer",
        dateRange: "2025 - atual",
        dateRange_en: "2025 - present",
        duration: "Em andamento",
        duration_en: "Ongoing",
        nodeText: "ateliê",
        bullets: [
            "Loja virtual para um ateliê de produtos artesanais, com catálogo e página de produto.",
            "Renderização no servidor com Express e Mustache, sobre TypeScript.",
            "Modelagem dos dados de produtos, pedidos e clientes em MongoDB.",
            "Identidade visual personalizada, seguindo a marca do ateliê."
        ],
        bullets_en: [
            "Online store for a handcrafted goods atelier, with catalog and product pages.",
            "Server-side rendering with Express and Mustache, on top of TypeScript.",
            "Data modeling for products, orders, and customers in MongoDB.",
            "Custom visual identity, following the atelier's brand."
        ],
        tags: [
            "TypeScript",
            "Node.js",
            "Express",
            "Mustache",
            "MongoDB"
        ]
    },
    {
        order: 5,
        title: "Desenvolvedor Front-end",
        title_en: "Front-end Developer",
        subtitle: "Formação B7Web · Projetos práticos",
        subtitle_en: "B7Web program · Hands-on projects",
        dateRange: "2025",
        dateRange_en: "2025",
        duration: "Concluído",
        duration_en: "Completed",
        nodeText: "B7",
        bullets: [
            "Página de uma hamburgueria moderna, responsiva em desktop, tablet e mobile.",
            "Cadastro com validação de campos e mensagens de erro em tempo real.",
            "Plataforma de blog com funcionalidades sociais: postar, remover, seguir e deixar de seguir.",
            "Back-end em PHP e Laravel com autenticação, permissões de acesso e controle de sessões."
        ],
        bullets_en: [
            "Modern burger shop page, responsive across desktop, tablet, and mobile.",
            "Sign-up form with field validation and real-time error messages.",
            "Blog platform with social features: post, remove, follow, and unfollow.",
            "Back end in PHP and Laravel with authentication, access permissions, and session control."
        ],
        tags: [
            "HTML",
            "CSS",
            "JavaScript",
            "React.js",
            "PHP",
            "Laravel",
            "MySQL"
        ]
    }
];
