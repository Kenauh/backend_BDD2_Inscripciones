const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const router     = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// ── Middlewares Globales ───────────────────────────────────
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Rutas ─────────────────────────────────────────────────
app.use('/api/v1', router);

// ── Health Check ──────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── Manejador de Errores (siempre al final) ───────────────
app.use(errorHandler);

module.exports = app;
