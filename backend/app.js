const express = require('express');
const cors = require('cors');
const path = require('path');
const mustacheExpress = require('mustache-express');
const analyticsMiddleware = require('./middlewares/analyticsMiddleware');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');
const viewRoutes = require('./routes/viewRoutes');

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
// As rotas que recebem imagens no corpo (certificados e capas de projeto) têm um
// parser próprio, com limite maior, aplicado só depois da autenticação.
const IMAGE_UPLOAD_ROUTES = /^\/api\/(certificates|(home-)?projects\/[^/]+\/image)(\/|$)/;
app.use((req, res, next) => (IMAGE_UPLOAD_ROUTES.test(req.path)
    ? next()
    : defaultJsonParser(req, res, next)));
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use(analyticsMiddleware);
app.use('/', viewRoutes);
app.use('/api', apiRoutes);
app.use(errorHandler);

module.exports = app;
