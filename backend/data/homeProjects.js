/**
 * Projetos da seção "Projetos em Destaque" da home.
 *
 * Usado em dois lugares: como reserva quando a coleção ProjetosHome está vazia
 * ou o banco não responde, e como conteúdo inicial de `npm run seed:home-projects`.
 * Depois de popular o banco, edite os projetos direto no MongoDB.
 */
module.exports = [
    {
        order: 1,
        title: 'CineMatch',
        detail: 'App + servidor • Flutter e Express',
        detail_en: 'App + server • Flutter and Express',
        description: 'Um "Tinder de filmes" para decidir o que assistir sem discussão. Duas pessoas ou um grupo de até dez entram na mesma sala, deslizam os filmes e o app mostra no que todo mundo concordou. Conta própria por pessoa, sala com código de seis letras e QR Code, votação no ritmo de cada um e match na hora.',
        description_en: 'A "Tinder for movies" to decide what to watch without arguing. Two people or a group of up to ten join the same room, swipe through films, and the app shows what everyone agreed on. Individual accounts, a six-letter room code with QR Code, voting at each person\'s own pace, and instant matches.',
        tags: ['Flutter', 'Dart', 'Node.js', 'Express', 'MongoDB'],
        image: '/assets/img/projects/previews/cinematch.webp',
        live_url: 'https://cine-match-omega-five.vercel.app',
        repo_url: 'https://github.com/LucasFelipeMartins/CineMatch'
    },
    {
        order: 2,
        title: 'Cardápio Digital',
        detail: 'Produto para clientes • Next.js',
        detail_en: 'Client product • Next.js',
        description: 'Cardápio por QR Code para hamburguerias, com notas de 0 a 10 dadas pelos próprios clientes. Quem senta na mesa aponta a câmera e vê foto, ingredientes, preço e a média de quem já comeu o lanche. O dono acompanha tudo por um painel administrativo, com uma instalação isolada por estabelecimento.',
        description_en: 'QR Code menu for burger shops, with 0-to-10 ratings given by the customers themselves. Diners point the camera and see photo, ingredients, price, and the average score from people who already ate that item. The owner tracks everything through an admin panel, with one isolated installation per restaurant.',
        tags: ['Next.js', 'TypeScript', 'Prisma', 'MongoDB', 'Tailwind'],
        image: '/assets/img/projects/cardapio-digital.svg',
        live_url: 'https://sistema-avaliacao-nu.vercel.app',
        repo_url: 'https://github.com/LucasFelipeMartins/Sistema-Avaliacao'
    },
    {
        order: 3,
        title: 'GestorPro',
        detail: 'Web e Android • React e Express',
        detail_en: 'Web and Android • React and Express',
        description: 'Plataforma de gestão de clientes e tarefas pensada para dar visão rápida da operação: cadastro, edição e remoção, prioridades, status e conclusão em poucos cliques. API em Express com autenticação JWT, Helmet e rate limit; front em React com Vite, empacotado também como aplicativo Android via Capacitor.',
        description_en: 'Client and task management platform built to give a fast view of the operation: create, edit, and delete, plus priorities, status, and completion in a few clicks. Express API with JWT authentication, Helmet, and rate limiting; React front end with Vite, also packaged as an Android app via Capacitor.',
        tags: ['React.js', 'TypeScript', 'Express', 'MongoDB', 'JWT'],
        image: '/assets/img/projects/previews/gestorpro.webp',
        live_url: 'https://gesto-finance.vercel.app',
        repo_url: 'https://github.com/LucasFelipeMartins/GestoFinance'
    }
];
