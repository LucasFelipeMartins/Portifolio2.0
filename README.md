# Portfólio 2.0 — Lucas Felipe Martins

Portfólio pessoal em Node.js: as páginas são renderizadas no servidor com Express e
Mustache, e o conteúdo dinâmico (projetos, certificados, livros e posts) vem de uma API REST própria
sobre MongoDB. O formulário de contato é protegido por reCAPTCHA e rate limit, e as
visitas são registradas por uma fila de analytics que não bloqueia a resposta.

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
  config/             Variáveis de ambiente e conexão com o MongoDB
  controllers/        Camada HTTP
  services/           Regras de negócio (inclui o conteúdo das páginas)
  repositories/       Acesso ao banco
  models/             Schemas do Mongoose
  middlewares/        Analytics, captcha, rate limit e tratamento de erros
  queues/             Fila em memória dos eventos de analytics
  views/              Templates Mustache
frontend/
  assets/             Imagens, capas dos projetos e currículo
  components/         i18n, tema, navegação e animações
  services/           Cliente da API
  scripts/script.js   Entrada do navegador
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
e-mail. O site sobe em http://localhost:3000.

Se o MongoDB estiver fora do ar, o site continua no ar: a página de projetos cai numa
lista local de projetos reais e as demais seções mostram o estado vazio.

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
avisa quais são. Depois disso, edite os projetos direto no MongoDB (Atlas ou Compass):
a lista do script é só o ponto de partida.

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
o texto em português aparece nos dois idiomas. `order` define a posição.

### Capas dos projetos

Cada projeto mostra, nesta ordem de prioridade: a imagem enviada pelo modo
administrador (guardada no MongoDB) → o campo `image` (caminho em
`frontend/assets/img/projects/` ou URL) → o mockup de terminal.

Para trocar uma capa, abra a home ou `/projetos` com `?admin`, informe a chave na
barra do rodapé e use **Trocar imagem** sobre o card. **Restaurar** apaga a imagem
enviada e volta para o campo `image`. A imagem é reduzida para no máximo 2000 px e
convertida em WebP no navegador; o ideal é um print em 16:9 (ex.: 1280×720).

As capas reais capturadas dos sites no ar ficam em
`frontend/assets/img/projects/previews/`. Para apontar os projetos do banco para
elas sem mexer em textos editados no Atlas:

```bash
npm run seed:projects -- --only-images --dry-run   # mostra o que mudaria
npm run seed:projects -- --only-images             # atualiza só o campo image
```

### Cadastrando certificados

A página `/certificados` tem um modo administrador para cadastrar e remover
certificados direto pelo site, sem abrir o banco:

1. Defina `ADMIN_TOKEN` no `.env` (e nas variáveis da Vercel) com uma chave longa e
   aleatória. Sem ela, o cadastro fica desativado.
2. Abra `/certificados?admin`. Aparece uma barra com o campo da chave e o botão
   **Adicionar certificado**. O modo continua ligado na aba até clicar em **Sair**.
3. Escolha a imagem (JPG, PNG ou WebP) e preencha nome, do que é o certificado,
   instituição e data. Código e link de verificação são opcionais.

O navegador reduz a imagem para no máximo 2000 px e a converte para WebP antes do
envio. Ela é gravada no próprio documento do MongoDB, porque o disco das funções da
Vercel é apagado a cada deploy. Cada card ganha um botão **Remover** no modo
administrador. Os filtros da página são montados a partir do campo "Certificado de".

## Variáveis de ambiente

| Variável | Obrigatória | Para quê |
| --- | --- | --- |
| `MONGO_URI` | sim | Conexão com o MongoDB |
| `PROJECTS_COLLECTION` | não | Nome da coleção de projetos (padrão `Projects`) |
| `HOME_PROJECTS_COLLECTION` | não | Nome da coleção dos projetos da home (padrão `ProjetosHome`) |
| `SITE_URL` | não | URL pública usada nas metatags Open Graph |
| `ADMIN_TOKEN` | sim para o modo administrador | Chave do modo `?admin` (certificados e capas de projeto). Vazio = escrita desativada |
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
`repo_url`, `live_url`, `order` e `screenshot` (capa enviada pelo modo administrador).
`Projects` também aceita `screenshot`.

**`books`** — `title`, `author`, `image`, `category`, `status` (`lido`, `lendo`,
`quero`), `amazon_link`.

**`certificates`** — preenchida pelo modo administrador de `/certificados`:
`title`, `subject` (do que é o certificado), `issuer` (instituição), `code`,
`issuedAt` (data), `url` (link de verificação) e `image` (`data` em binário,
`contentType` e `size`). A listagem da API nunca devolve os bytes da imagem: cada
uma é servida pela própria rota.

**`posts`** — `title`, `description`, `url`, `tags`, `read_time`, `date`, `views`.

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
| `PUT` / `DELETE` | `/api/projects/:id/image` | Troca / remove a capa enviada — exige `Authorization: Bearer <ADMIN_TOKEN>` |
| `GET` | `/api/home-projects` | Projetos da home (coleção `ProjetosHome`) |
| `GET` | `/api/home-projects/:id/image` | Capa enviada de um projeto da home |
| `PUT` / `DELETE` | `/api/home-projects/:id/image` | Troca / remove a capa enviada — exige `Authorization: Bearer <ADMIN_TOKEN>` |
| `GET` | `/api/books` | Estante de livros |
| `GET` | `/api/certificates` | Lista de certificados (sem os bytes das imagens) |
| `GET` | `/api/certificates/:id/image` | Imagem de um certificado |
| `POST` | `/api/certificates` | Cadastra um certificado — exige `Authorization: Bearer <ADMIN_TOKEN>` |
| `DELETE` | `/api/certificates/:id` | Remove um certificado — exige `Authorization: Bearer <ADMIN_TOKEN>` |
| `GET` | `/api/posts` | Posts do blog |
| `PATCH` | `/api/posts/:id/view` | Incrementa as visualizações de um post |
| `POST` | `/api/contact` | Formulário de contato (reCAPTCHA + rate limit) |
| `POST` | `/api/analytics/track` | Registra a visita com região e horário local |
| `GET` | `/api/test/db` | Diagnóstico das coleções — **apenas fora de produção** |

## Licença

MIT — veja [LICENSE](LICENSE).
