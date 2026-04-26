/**
 * Middleware de validación de datos de reserva usando express-validator.
 */
const { body, validationResult } = require('express-validator');

const reservaValidators = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  body('fecha')
    .isISO8601()
    .withMessage('Fecha inválida (formato YYYY-MM-DD)')
    .custom((value) => {
      const fecha = new Date(value);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      if (fecha < hoy) {
        throw new Error('La fecha no puede ser en el pasado');
      }
      return true;
    }),
  body('hora')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Hora inválida (formato HH:MM)'),
  body('personas')
    .isInt({ min: 1, max: 20 })
    .withMessage('Personas debe ser un entero entre 1 y 20'),
];

function handleValidation(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })),
    });
  }
  next();
}

module.exports = { reservaValidators, handleValidation };
