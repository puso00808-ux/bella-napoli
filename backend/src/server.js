/**
 * Punto de entrada del backend de Bella Napoli.
 * Configura Express, middlewares, conexión a MongoDB y rutas.
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const seedAdmin = require('./config/seedAdmin');
const reservasRouter = require('./routes/reservas');
const authRouter = require('./routes/auth');

const app = express();

// Middlewares globales
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan('dev'));

// Servir el frontend estático (index.html, admin.html, css, js)
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Healthcheck básico
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'bella-napoli-api' });
});

// Rutas de la API
app.use('/api/auth', authRouter);
app.use('/api/reservas', reservasRouter);

// Manejo de rutas no encontradas bajo /api
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Ruta de API no encontrada' });
});

// Manejo centralizado de errores
app.use((err, _req, res, _next) => {
  console.error('Error no controlado:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

const PORT = process.env.PORT || 4000;

// Arrancar servidor después de conectar a la base de datos y hacer seed del admin
connectDB()
  .then(seedAdmin)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🍕 Servidor Bella Napoli escuchando en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo iniciar el servidor:', err.message);
    process.exit(1);
  });
