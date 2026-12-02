/**
 * Popula a coleção de projetos do MongoDB.
 *
 *   npm run seed:projects              → insere os que faltam e atualiza os existentes
 *   npm run seed:projects -- --replace → apaga a coleção e insere só esta lista
 *   npm run seed:projects -- --dry-run → só mostra o que faria, sem gravar
 *   npm run seed:projects -- --only-images → atualiza só o campo image dos
 *                                            projetos que já existem (não mexe
 *                                            em textos editados no Atlas)
 *
 * O casamento é feito por `title`: rodar duas vezes não duplica nada.
 */
require('../config/env');
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const Project = require('../models/projectModel');

const PROJECTS = [
    {
        title: 'CineMatch',
        description: 'Um "Tinder de filmes" para decidir o que assistir sem discussão. Duas pessoas ou um grupo de até dez entram na mesma sala, deslizam os filmes e o app mostra no que todo mundo concordou. Conta própria por pessoa, sala com código de seis letras e QR Code, votação no ritmo de cada um e match na hora. App em Flutter para Android, iOS e web, com servidor Express fazendo a ponte com a API do TMDB.',
        date: '2026',
        tags: ['Flutter', 'Dart', 'Node.js', 'Express', 'MongoDB', 'TMDB API'],
        category: 'fullstack',
        status: 'production',
        image: '/assets/img/projects/previews/cinematch.webp',
        repo_url: 'https://github.com/LucasFelipeMartins/CineMatch',
        live_url: 'https://cine-match-omega-five.vercel.app'
    },
    {
        title: 'Cardápio Digital com Avaliações',
        description: 'Cardápio por QR Code para hamburguerias, com notas de 0 a 10 dadas pelos próprios clientes. Quem senta na mesa aponta a câmera e vê foto, ingredientes, preço e a média de quem já comeu o lanche. O dono acompanha os pratos e as avaliações por um painel administrativo, e cada estabelecimento roda a própria instalação, com banco e senha isolados.',
        date: '2026',
        tags: ['Next.js', 'TypeScript', 'Prisma', 'MongoDB', 'Tailwind', 'Vercel Blob'],
        category: 'fullstack',
        status: 'production',
        image: '/assets/img/projects/cardapio-digital.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Sistema-Avaliacao',
        live_url: 'https://sistema-avaliacao-nu.vercel.app'
    },
    {
        title: 'GestorPro',
        description: 'Plataforma de gestão de clientes e tarefas pensada para dar visão rápida da operação: cadastro, edição e remoção, prioridades, status e conclusão em poucos cliques. API em Express com autenticação JWT, Helmet e rate limit; front em React com Vite e TanStack Query, empacotado também como aplicativo Android via Capacitor.',
        date: '2026',
        tags: ['React', 'TypeScript', 'Vite', 'Express', 'MongoDB', 'JWT'],
        category: 'fullstack',
        status: 'production',
        image: '/assets/img/projects/previews/gestorpro.webp',
        repo_url: 'https://github.com/LucasFelipeMartins/GestoFinance',
        live_url: 'https://gesto-finance.vercel.app'
    },
    {
        title: 'Vitrine da Vendedora',
        description: 'Vitrine de produtos que fecha a venda pelo WhatsApp: a cliente abre o link, vê foto, coleção, preço e estoque e chama a vendedora com o nome do produto já escrito na mensagem. Quem quiser deixa o contato para ser avisado quando chegar novidade das coleções que acompanha. Painel próprio para cadastrar coleções, produtos e estoque.',
        date: '2026',
        tags: ['Next.js', 'TypeScript', 'Prisma', 'MongoDB', 'Tailwind'],
        category: 'fullstack',
        status: 'production',
        image: '/assets/img/projects/vitrine-vendedora.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Pagina-Vendedora',
        live_url: 'https://pagina-vendedora.vercel.app'
    },
    {
        title: 'E-commerce de Roupas — EMCOMP',
        description: 'Loja virtual de roupas construída na EMCOMP, a empresa júnior do IF Sudeste MG, com foco na experiência de compra e na gestão completa do sistema. Front-end em React.js com TailwindCSS e APIs REST em Node.js com Adonis sobre PostgreSQL, cobrindo cadastro de clientes, login, carrinho e filtros por categoria, preço e tamanho.',
        date: '2025 - 2026',
        tags: ['React.js', 'TailwindCSS', 'Node.js', 'Adonis', 'PostgreSQL'],
        category: 'fullstack',
        status: 'progress',
        image: '/assets/img/projects/emcomp.svg',
        repo_url: '',
        live_url: ''
    },
    {
        title: 'Plataforma Ryse (TCC)',
        description: 'Trabalho de conclusão de curso: uma plataforma que unifica gestão de exames médicos, planos nutricionais e fichas de treino. O diferencial arquitetural é a gestão híbrida — um motor de regras de IA gera a pré-análise e o profissional humano valida. Esta etapa entregou a modelagem completa: diagramas de classes, casos de uso, atividades, máquina de estados e implantação, além dos protótipos de interface e das métricas de esforço.',
        date: '2026',
        tags: ['UML', 'Arquitetura de Software', 'UI/UX', 'Métricas de Software'],
        category: 'fullstack',
        status: 'progress',
        image: '/assets/img/projects/ryse.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Projeto-Ryse',
        live_url: 'https://projeto-ryse.vercel.app'
    },
    {
        title: 'Grupo NORP',
        description: 'Site institucional do Grupo NORP, com carrossel de logos no hero, cards das empresas do grupo e seção sobre a história do cliente. O front estático é servido por um backend Express escrito em TypeScript, publicado como função serverless na Vercel.',
        date: '2026',
        tags: ['Node.js', 'TypeScript', 'Express', 'HTML', 'CSS', 'Vercel'],
        category: 'fullstack',
        status: 'production',
        image: '/assets/img/projects/previews/grupo-norp.webp',
        repo_url: 'https://github.com/LucasFelipeMartins/ProjetoGermano',
        live_url: 'https://projeto-germano.vercel.app'
    },
    {
        title: 'Projeto Ateliê',
        description: 'Loja virtual para um ateliê de produtos artesanais, com catálogo, página de produto e a base para gestão de clientes e pedidos. Renderização no servidor com Express e Mustache sobre TypeScript, dados em MongoDB e identidade visual feita sob medida para a marca do ateliê.',
        date: '2025 - 2026',
        tags: ['TypeScript', 'Node.js', 'Express', 'Mustache', 'MongoDB'],
        category: 'fullstack',
        status: 'progress',
        image: '/assets/img/projects/atelie.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Projeto-Atelie',
        live_url: ''
    },
    {
        title: 'Hamburgueria B7Web',
        description: 'Página de uma hamburgueria moderna, com layout responsivo em desktop, tablet e mobile, e página de cadastro com validação de campos obrigatórios, tamanho mínimo e mensagens de erro em tempo real. Projeto da formação B7Web, focado nos fundamentos de HTML, CSS e JavaScript.',
        date: '2025',
        tags: ['HTML', 'CSS', 'JavaScript'],
        category: 'frontend',
        status: 'finished',
        image: '/assets/img/projects/b7burguer.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Projeto-B7BURGUER',
        live_url: ''
    },
    {
        title: 'Portfólio 2.0',
        description: 'Este portfólio. Aplicação Node.js com Express e Mustache renderizando as páginas no servidor, API REST própria para projetos, livros, posts e contato, formulário protegido por reCAPTCHA e rate limit, e uma fila de analytics que registra as visitas sem travar a resposta.',
        date: '2026',
        tags: ['Node.js', 'Express', 'Mustache', 'MongoDB', 'JavaScript'],
        category: 'backend',
        status: 'production',
        image: '/assets/img/projects/portfolio.svg',
        repo_url: 'https://github.com/LucasFelipeMartins/Portifolio2.0',
        live_url: ''
    }
];

const flags = process.argv.slice(2);
const shouldReplace = flags.includes('--replace');
const isDryRun = flags.includes('--dry-run');
const onlyImages = flags.includes('--only-images');

/** Atualiza só a capa padrão (image) de projetos já existentes, casando por title. */
const updateImagesOnly = async (existing) => {
    let atualizados = 0;
    for (const project of PROJECTS) {
        const current = existing.find((item) => item.title === project.title);
        if (!current) {
            console.log(`   – ${project.title}: não está no banco, ignorado`);
            continue;
        }
        if (current.image === project.image) {
            continue;
        }
        console.log(`   • ${project.title}: ${current.image || '(sem imagem)'} → ${project.image}`);
        if (!isDryRun) {
            await Project.updateOne({ _id: current._id }, { $set: { image: project.image } });
        }
        atualizados += 1;
    }
    console.log(`\n${isDryRun ? '🔍 --dry-run: atualizaria' : '✅ Atualizada(s)'} ${atualizados} imagem(ns).`);
};

const listCurrent = async () => {
    const existing = await Project.find().select('title category status image').lean();
    console.log(`\n📋 A coleção "${Project.collection.collectionName}" tem ${existing.length} projeto(s) hoje:`);
    existing.forEach((project) => console.log(`   • ${project.title}`));
    return existing;
};

const run = async () => {
    const connection = await connectDatabase();
    if (!connection) {
        console.error('\n❌ Sem conexão com o MongoDB. Confira MONGO_URI no .env e o Network Access do Atlas.');
        process.exitCode = 1;
        return;
    }

    const existing = await listCurrent();

    if (onlyImages) {
        console.log('\n🖼️  --only-images: atualizando só as capas.');
        await updateImagesOnly(existing);
        return;
    }

    if (isDryRun) {
        console.log(`\n🔍 --dry-run: nada foi gravado.`);
        console.log(`   ${shouldReplace ? 'Apagaria' : 'Manteria'} os ${existing.length} projeto(s) acima.`);
        console.log(`   Gravaria estes ${PROJECTS.length}:`);
        PROJECTS.forEach((project) => console.log(`   • ${project.title}`));
        return;
    }

    if (shouldReplace) {
        const { deletedCount } = await Project.deleteMany({});
        console.log(`\n🗑️  ${deletedCount} projeto(s) removido(s).`);
        await Project.insertMany(PROJECTS);
        console.log(`✅ ${PROJECTS.length} projeto(s) inserido(s).`);
    } else {
        let inseridos = 0;
        let atualizados = 0;

        for (const project of PROJECTS) {
            const result = await Project.updateOne(
                { title: project.title },
                { $set: project },
                { upsert: true }
            );

            if (result.upsertedCount) {
                inseridos += 1;
            } else if (result.modifiedCount) {
                atualizados += 1;
            }
        }

        console.log(`\n✅ ${inseridos} inserido(s), ${atualizados} atualizado(s).`);

        const orfaos = existing.filter((item) => !PROJECTS.some((project) => project.title === item.title));
        if (orfaos.length) {
            console.log(`\n⚠️  Estes projetos antigos continuam no banco e vão aparecer no site:`);
            orfaos.forEach((item) => console.log(`   • ${item.title}`));
            console.log(`   Para começar do zero apenas com a lista nova, rode com --replace.`);
        }
    }

    await listCurrent();
};

run()
    .catch((error) => {
        console.error('\n❌ Falha ao popular os projetos:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.connection.close());
