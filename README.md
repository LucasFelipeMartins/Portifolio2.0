# Portfólio 2.0 — Lucas Felipe Martins

Portfólio pessoal em Node.js: as páginas são renderizadas no servidor com Express e
Mustache, e o conteúdo dinâmico (projetos, experiências, recomendações, certificados,
livros e posts) vem de uma API REST própria sobre MongoDB. Tudo isso é editado pelo
painel **`/admin`**, protegido por usuário e senha. O formulário de contato é protegido
por reCAPTCHA e rate limit, e as visitas são registradas por uma fila de analytics que
não bloqueia a resposta.

**Site:** https://portifolio-engenheiro-de-software-two.vercel.app

## Stack

| Camada | Tecnologias |
| --- | --- |
| Servidor | Node.js, Express 5, Mustache Express |
| Dados | MongoDB, Mongoose |
| Front-end | HTML, CSS e JavaScript (ES Modules), sem build |
| Integrações | Nodemailer (Mailtrap), Google reCAPTCHA, ip-api |
| Deploy | Vercel |

## Estrutura

```
backend/
  app.js              Configuração do Express (views, estáticos, rotas)
  server.js           Entrada local e handler serverless da Vercel
  admin/              Seções do painel /admin: campos, validação e conteúdo padrão
  config/             Variáveis de ambiente e conexão com o MongoDB
  controllers/        Camada HTTP
  data/               Conteúdo padrão (usado quando a coleção está vazia)
  services/           Regras de negócio (inclui o conteúdo das páginas)
  repositories/       Acesso ao banco
  models/             Schemas do Mongoose
  middlewares/        Login do admin, analytics, captcha, rate limit e erros
  queues/             Fila em memória dos eventos de analytics
  scripts/            Seeds e geração do hash da senha do admin
  utils/              Markdown, sessão do admin, validação de campos
  views/              Templates Mustache
frontend/
  assets/             Imagens, capas dos projetos e currículo
  components/         i18n, tema, navegação e animações (admin/: formulário do painel)
  services/           Cliente da API
  scripts/script.js   Entrada do navegador
  scripts/admin.js    Painel /admin
  styles/style.css    Estilos
```

## Rodando localmente

Requisitos: **Node.js 18+** e um banco **MongoDB** (o [Atlas](https://www.mongodb.com/cloud/atlas) tem plano gratuito).

```bash
npm install
cp .env.example .env
npm start
```

Preencha o `.env` com a string de conexão do MongoDB e as chaves do reCAPTCHA e do
e-mail. Para entrar no painel, defina também o usuário e a senha (veja
[Painel do administrador](#painel-do-administrador)). O site sobe em http://localhost:3000.

Se o MongoDB estiver fora do ar, o site continua no ar: projetos, experiências e
recomendações caem no conteúdo local de `backend/data/` e as demais seções mostram o
estado vazio.

### Populando os projetos

O banco é a fonte da verdade: **sempre que a coleção `Projects` tiver ao menos um
documento, é ela que aparece na página** — a lista local em
`frontend/services/projectsService.js` só entra quando a coleção está vazia ou o banco
está inacessível. Para gravar a lista completa no MongoDB:

```bash
npm run seed:projects              # insere os que faltam e atualiza os existentes
npm run seed:projects -- --dry-run # mostra o que faria, sem gravar nada
npm run seed:projects -- --replace # apaga a coleção e insere só a lista do script
```

O casamento é feito por `title`, então rodar duas vezes não duplica nada. Sem
`--replace`, projetos antigos que não estão na lista continuam no banco — e o script
avisa quais são. Depois disso, edite os projetos pelo painel `/admin`: a lista do
script é só o ponto de partida. (O botão **Importar conteúdo atual** do painel faz o
mesmo que o seed, sem precisar de terminal.)

### Projetos da home

A seção "Projetos em Destaque" da página inicial vem da coleção **`ProjetosHome`**,
separada de `Projects` para a home ter texto, ordem e capa próprios. Se a coleção
estiver vazia ou o banco não responder em 3 s, a home usa a lista local de
`backend/data/homeProjects.js`. Para gravar essa lista no MongoDB:

```bash
npm run seed:home-projects              # insere os que faltam e atualiza os existentes
npm run seed:home-projects -- --dry-run # mostra o que faria, sem gravar nada
```

Os campos `detail_en` e `description_en` são a versão em inglês do card; sem eles,
o texto em português aparece nos dois idiomas. `order` define a posição (no painel,
pelas setas de cada item).

### Capas dos projetos

Cada projeto mostra, nesta ordem de prioridade: a imagem enviada pelo modo
administrador (guardada no MongoDB) → o campo `image` (caminho em
`frontend/assets/img/projects/` ou URL) → o mockup de terminal.

Para trocar uma capa, edite o projeto no painel `/admin` ou, já logado, abra a home
ou `/projetos` e use **Trocar imagem** sobre o card. **Restaurar** apaga a imagem
enviada e volta para o campo `image`. A imagem é reduzida para no máximo 2000 px e
convertida em WebP no navegador; o ideal é um print em 16:9 (ex.: 1280×720).

As capas reais capturadas dos sites no ar ficam em
`frontend/assets/img/projects/previews/`. Para apontar os projetos do banco para
elas sem mexer em textos editados no Atlas:

```bash
npm run seed:projects -- --only-images --dry-run   # mostra o que mudaria
npm run seed:projects -- --only-images             # atualiza só o campo image
```

## Painel do administrador

O endereço **`/admin`** (link "Página administrador" no rodapé da home) reúne num lugar
só tudo o que antes era editado direto no banco:

| Seção | O que dá para fazer |
| --- | --- |
| Visão geral | Totais de cada seção e as últimas mensagens |
| Mensagens | Ler quem escreveu pela página de contato, marcar como lida, responder por e-mail, excluir |
| Projetos da home / Projetos | Criar, editar, excluir, reordenar e trocar a capa |
| Experiências | Linha do tempo da home: cargo, empresa, período, tópicos, tecnologias, ícone |
| Recomendações | Nome, cargo, texto e cor do avatar |
| Blog | Posts em markdown com capa, categoria (dica, novidade, curiosidade), rascunho e versão em inglês |
| Certificados / Livros | Cadastro completo, com imagem |

Cada formulário tem um bloco **Versão em inglês**; campo em inglês vazio = o texto em
português aparece nos dois idiomas. As imagens são reduzidas para no máximo 2000 px e
convertidas em WebP no navegador, e ficam gravadas no próprio documento do MongoDB (o
disco das funções da Vercel é apagado a cada deploy).

### Configurando o login

Só existe um usuário, definido nas variáveis de ambiente. A senha nunca fica no
`.env`: guarde só o hash dela.

```bash
npm run admin:hash-password   # pede a senha duas vezes e imprime o hash
```

Copie o resultado para `ADMIN_PASSWORD_HASH` e escolha o usuário em `ADMIN_USER` (no
`.env` e em **Settings → Environment Variables** da Vercel). Sem as duas variáveis, o
painel mostra que o login não foi configurado e nenhuma escrita é aceita.

O login cria um cookie de sessão `HttpOnly` assinado, que vale por
`ADMIN_SESSION_HOURS` horas (padrão 12). Trocar a senha encerra todas as sessões
abertas. Depois de 8 tentativas erradas em 15 minutos, o IP espera para tentar de novo.

### Primeiro acesso

Experiências, recomendações, projetos e o post antigo do blog estavam fixos no código.
Enquanto a coleção de cada um estiver vazia, o site continua mostrando esse conteúdo
local. Para passar a editá-lo pelo painel, abra a seção e clique em **Importar conteúdo
atual**: os itens que faltam são gravados no banco e, dali em diante, o banco manda.
Importar de novo não duplica nada.

### Blog

Cada post publicado ganha a página `/blog/<endereço>`, com sumário montado a partir dos
títulos. O texto é escrito em markdown (títulos, negrito, itálico, listas, citações,
código, links e imagens), e o painel tem a aba **Visualizar** para conferir antes de
salvar. O HTML é gerado no servidor só com as marcações acima: qualquer HTML digitado
aparece como texto. Desmarcar **Publicado** transforma o post em rascunho. Preencher
**Link externo** faz o card do blog abrir esse link em vez da página do post.

### Atalhos nas páginas públicas

Logado, a home, `/projetos` e `/certificados` mostram uma barra no rodapé com o link do
painel: os cards de projeto ganham **Trocar imagem** / **Restaurar** e a página de
certificados ganha **Adicionar certificado** e **Remover**.

## Variáveis de ambiente

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `MONGO_URI` | sim | Conexão com o MongoDB |
| `PROJECTS_COLLECTION` | não | Nome da coleção de projetos (padrão `Projects`) |
| `HOME_PROJECTS_COLLECTION` | não | Nome da coleção dos projetos da home (padrão `ProjetosHome`) |
| `SITE_URL` | não | URL pública usada nas metatags Open Graph |
| `ADMIN_USER` | sim para o painel | Usuário do painel `/admin` |
| `ADMIN_PASSWORD_HASH` | sim para o painel | Hash da senha, gerado por `npm run admin:hash-password` |
| `ADMIN_SESSION_SECRET` | não | Chave que assina o cookie de sessão. Vazio = derivada do hash da senha |
| `ADMIN_SESSION_HOURS` | não | Duração da sessão do painel, em horas (padrão `12`) |
| `CORS_ORIGINS` | não | Origens externas liberadas na API, separadas por vírgula. Vazio = só o próprio site |
| `PORT` | não | Porta local (padrão `3000`) |
| `NODE_ENV` | sim em produção | Use `production` na Vercel — fora disso as respostas de erro incluem stack trace |
| `EMAIL_USER` / `EMAIL_PASS` | sim para o contato | Credenciais SMTP |
| `CONTACT_EMAIL` | sim para o contato | Destinatário das mensagens |
| `EMAIL_SMTP_*` | não | Host, porta e timeouts do SMTP |
| `RECAPTCHA_SITE_KEY` / `RECAPTCHA_SECRET_KEY` | sim para o contato | Sem elas o formulário fica desabilitado |
| `CONTACT_RATE_LIMIT_*`, `ANALYTICS_*` | não | Limites de requisições e da fila de analytics |

A lista completa, com os valores padrão, está no `.env.example`.

## Deploy na Vercel

1. Importe o repositório em **Add New → Project**. O `vercel.json` já define tudo:
   os arquivos de `frontend/` são servidos como estáticos e todas as demais rotas caem
   na função serverless de `backend/server.js`.
2. Em **Settings → Environment Variables**, cadastre as variáveis da tabela acima.
   Use `NODE_ENV=production` e `SITE_URL` com o domínio final.
3. No MongoDB Atlas, libere o acesso em **Network Access** para `0.0.0.0/0` — os IPs
   das funções da Vercel são dinâmicos.
4. No painel do reCAPTCHA, adicione o domínio da Vercel na lista de domínios
   permitidos, senão o widget não carrega em produção.
5. Faça o deploy. Não é necessário definir Build Command nem Output Directory.

## Coleções do MongoDB

**`Projects`** — cards da página de projetos:

```json
{
  "title": "CineMatch",
  "description": "Um \"Tinder de filmes\"...",
  "date": "2026",
  "tags": ["Flutter", "Node.js", "MongoDB"],
  "category": "fullstack",
  "status": "production",
  "image": "/assets/img/projects/cinematch.svg",
  "repo_url": "https://github.com/...",
  "live_url": "https://..."
}
```

`category` aceita `frontend`, `backend` ou `fullstack`; `status` aceita `finished`,
`production` ou `progress` — são os valores dos filtros da página. `image` pode ser um
caminho de `frontend/assets/img/projects/` ou uma URL `https://`; sem imagem, o card
volta para o mockup de terminal.

**`ProjetosHome`** — cards da seção "Projetos em Destaque" da home: `title`,
`detail`/`detail_en`, `description`/`description_en`, `tags`, `image`,
`repo_url`, `live_url`, `order` e `screenshot` (capa enviada pelo painel).
`Projects` também aceita `screenshot` e `description_en`.

**`experiences`** — linha do tempo da home: `title`, `subtitle` (empresa/projeto),
`dateRange`, `duration`, `bullets` (tópicos), `tags`, `nodeIcon` (classe do Font
Awesome) ou `nodeText` (texto curto no lugar do ícone), `order` e as versões `*_en`.

**`recommendations`** — `name`, `initials`, `role`/`role_en`, `text`/`text_en`,
`color` (cor do avatar) e `order`.

**`messages`** — mensagens da página de contato: `name`, `email`, `message`, `read`
e `createdAt`. Cada mensagem também é enviada por e-mail; se o e-mail falhar, ela fica
salva aqui (e vice-versa).

**`books`** — `title`, `author`, `image` (link) ou `cover` (imagem enviada),
`category`, `status` (`lido`, `lendo`, `quero`), `amazon_link`.

**`certificates`** — preenchida pelo painel ou pela página `/certificados`:
`title`, `subject` (do que é o certificado), `issuer` (instituição), `code`,
`issuedAt` (data), `url` (link de verificação) e `image` (`data` em binário,
`contentType` e `size`). A listagem da API nunca devolve os bytes da imagem: cada
uma é servida pela própria rota.

**`posts`** — `title`, `slug` (endereço em `/blog/<slug>`), `category` (`dica`,
`novidade`, `curiosidade`), `description`, `content` (markdown), `tags`, `cover` (capa
enviada), `published`, `publishedAt`, `readMinutes`, `views`, `url` (link externo
opcional) e as versões `title_en`, `description_en` e `content_en`. Posts antigos só com
`url`, `read_time` e `date` continuam funcionando.

**`visits`** — preenchida automaticamente pela fila de analytics. Cada visita vira
um único documento: o servidor cria o registro e o navegador completa com o fuso e o
horário local.

```json
{
  "eventId": "b6f0...",
  "fingerprint": "151b9f34c819...",
  "ip": "177.85.10.20",
  "device": "Mozilla/5.0 (Linux; Android 13)",
  "location": {
    "city": "Rio Pomba", "region": "Minas Gerais", "regionCode": "MG",
    "country": "Brazil", "countryCode": "BR",
    "latitude": -21.27, "longitude": -43.17,
    "timezone": "America/Sao_Paulo", "source": "edge+ip-api"
  },
  "visitor": {
    "timezone": "America/Sao_Paulo", "localTime": "2026-09-01 09:14:03",
    "utcOffsetMinutes": -180, "language": "pt-BR",
    "screen": "412x915", "viewport": "412x780"
  },
  "pageVisited": "/projetos",
  "referrer": "https://google.com",
  "metadata": { "source": "api", "sources": ["middleware", "api"] },
  "timestamp": "2026-09-01T12:14:03.000Z"
}
```

`timestamp` é o relógio do servidor (UTC na Vercel) e `visitor.localTime` é a hora do
relógio de quem visitou. A região vem dos cabeçalhos de geolocalização da Vercel e é
completada pelo [ip-api](http://ip-api.com); `location.source` registra de onde veio o
dado (`edge`, `ip-api`, `edge+ip-api`, `local` ou `unknown`). Nada é preenchido por
suposição: o que não for descoberto fica vazio.

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Estado da API |
| `GET` | `/api/projects` | Lista de projetos |
| `GET` | `/api/projects/:id/image` | Capa enviada de um projeto |
| `GET` | `/api/home-projects` | Projetos da home (coleção `ProjetosHome`) |
| `GET` | `/api/home-projects/:id/image` | Capa enviada de um projeto da home |
| `GET` | `/api/books` | Estante de livros |
| `GET` | `/api/books/:id/image` | Capa enviada de um livro |
| `GET` | `/api/certificates` | Lista de certificados (sem os bytes das imagens) |
| `GET` | `/api/certificates/:id/image` | Imagem de um certificado |
| `GET` | `/api/posts` | Posts publicados do blog |
| `GET` | `/api/posts/:id/image` | Capa de um post |
| `PATCH` | `/api/posts/:id/view` | Incrementa as visualizações de um post |
| `POST` | `/api/contact` | Formulário de contato (reCAPTCHA + rate limit) |
| `POST` | `/api/analytics/track` | Registra a visita com região e horário local |
| `GET` | `/api/test/db` | Diagnóstico das coleções — **apenas fora de produção** |

As rotas públicas só leem. Toda escrita passa pelo painel, em `/api/admin`, e exige a
sessão de login (cookie) e a mesma origem do site:

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/api/admin/login` · `/api/admin/logout` | Entra / sai |
| `GET` | `/api/admin/session` | Diz se o login está configurado e se há sessão |
| `GET` | `/api/admin/resources` · `/api/admin/summary` | Campos de cada seção / totais |
| `GET` · `PATCH` · `DELETE` | `/api/admin/messages` · `/api/admin/messages/:id` | Mensagens do contato |
| `GET` · `POST` | `/api/admin/:secao` | Lista / cria |
| `PUT` · `DELETE` | `/api/admin/:secao/:id` | Edita / exclui |
| `PUT` · `DELETE` | `/api/admin/:secao/:id/image` | Troca / remove a imagem enviada |
| `POST` | `/api/admin/:secao/reorder` | Salva a nova ordem |
| `POST` | `/api/admin/:secao/import-defaults` | Importa o conteúdo local que falta |
| `POST` | `/api/admin/posts/preview` | Converte markdown em HTML para a pré-visualização |

`:secao` é `home-projects`, `projects`, `experiences`, `recommendations`, `posts`,
`certificates` ou `books`.

## Licença

MIT — veja [LICENSE](LICENSE).
