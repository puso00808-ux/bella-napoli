/**
 * Rutas de autenticación.
 *   POST /api/auth/register  -> crear usuario (rol: user)
 *   POST /api/auth/login     -> iniciar sesión, devuelve JWT
 *   GET  /api/auth/me        -> usuario autenticado
 */
const { Router } = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validateReserva');

const router = Router();

const registerValidators = [
  body('nombre').trim().isLength({ min: 2, max: 100 }).withMessage('Nombre inválido'),
  body('email').trim().isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
];

const loginValidators = [
  body('email').trim().isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 1 }).withMessage('Contraseña obligatoria'),
];

router.post('/register', registerValidators, handleValidation, register);
router.post('/login', loginValidators, handleValidation, login);
router.get('/me', requireAuth, me);

module.exports = router;
