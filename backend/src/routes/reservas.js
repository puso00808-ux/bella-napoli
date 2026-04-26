/**
 * Rutas REST para el recurso Reservas.
 *   POST   /api/reservas      -> crear una reserva (público, validada)
 *   GET    /api/reservas      -> listar reservas (solo admin)
 *   DELETE /api/reservas/:id  -> eliminar reserva (solo admin)
 */
const { Router } = require('express');
const {
  crearReserva,
  listarReservas,
  eliminarReserva,
} = require('../controllers/reservasController');
const { reservaValidators, handleValidation } = require('../middleware/validateReserva');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = Router();

router.post('/', reservaValidators, handleValidation, crearReserva);
router.get('/', requireAuth, requireAdmin, listarReservas);
router.delete('/:id', requireAuth, requireAdmin, eliminarReserva);

module.exports = router;
