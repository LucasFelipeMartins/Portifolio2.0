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
// As rotas de certificados recebem imagens no corpo e têm um parser próprio,
// aplicado só depois da autenticação (ver routes/certificateRoutes.js).
app.use((req, res, next) => (req.path.startsWith('/api/certificates')
    ? next()
    : defaultJsonParser(req, res, next)));
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use(analyticsMiddleware);
app.use('/', viewRoutes);
app.use('/api', apiRoutes);
app.use(errorHandler);

module.exports = app;
