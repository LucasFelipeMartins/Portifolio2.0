const express = require('express');
const cors = require('cors');
const path = require('path');
const mustacheExpress = require('mustache-express');
const analyticsMiddleware = require('./middlewares/analyticsMiddleware');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');
const viewRoutes = require('./routes/viewRoutes');
const pageContentService = require('./services/pageContentService');
const { connectDatabase } = require('./config/database');

const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

// Requisições do próprio site não passam por CORS; as de outras origens só são
// liberadas se estiverem em CORS_ORIGINS.
const corsOptions = {
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin))
};

const app = express();

app.engine('mustache', mustacheExpress(path.join(__dirname, 'views', 'partials'), '.mustache'));
app.set('view engine', 'mustache');
app.set('views', path.join(__dirname, 'views'));

const defaultJsonParser = express.json({ limit: '32kb' });

app.use(cors(corsOptions));
// O painel /admin tem parser próprio, com limite maior (o corpo pode trazer uma
// imagem em base64), aplicado só depois de conferir a sessão.
const ADMIN_API = /^\/api\/admin(\/|$)/;
app.use((req, res, next) => (ADMIN_API.test(req.path)
    ? next()
    : defaultJsonParser(req, res, next)));
app.use(express.static(path.join(__dirname, '..', 'frontend')));
// Se a conexão com o banco caiu no boot, qualquer visita dispara uma nova
// tentativa (sem esperar por ela: a home tem conteúdo de reserva).
app.use((req, res, next) => {
    connectDatabase();
    next();
});
app.use(analyticsMiddleware);
app.use('/', viewRoutes);
app.use('/api', apiRoutes);

// Nada respondeu: JSON para a API, página 404 para o resto.
app.use((req, res) => {
    if (req.path.startsWith('/api/') || req.method !== 'GET') {
        return res.status(404).json({ error: 'Rota não encontrada.' });
    }
    res.status(404).render('404', pageContentService.getNotFoundViewModel());
});

app.use(errorHandler);

module.exports = app;
