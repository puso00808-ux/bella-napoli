/**
 * Controladores para el recurso Reservas.
 */
const Reserva = require('../models/Reserva');

// POST /api/reservas  (público)
async function crearReserva(req, res, next) {
  try {
    const { nombre, email, fecha, hora, personas } = req.body;
    const reserva = await Reserva.create({ nombre, email, fecha, hora, personas });
    res.status(201).json({
      mensaje: '¡Reserva confirmada! Te esperamos en Bella Napoli.',
      reserva,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/reservas  (admin)
// Soporta filtros por query: ?desde=YYYY-MM-DD&hasta=YYYY-MM-DD&email=
async function listarReservas(req, res, next) {
  try {
    const { desde, hasta, email } = req.query;
    const filtro = {};
    if (desde || hasta) {
      filtro.fecha = {};
      if (desde) filtro.fecha.$gte = new Date(desde);
      if (hasta) filtro.fecha.$lte = new Date(hasta);
    }
    if (email) filtro.email = email.toLowerCase();

    const reservas = await Reserva.find(filtro).sort({ fecha: 1, hora: 1 });
    res.json({ total: reservas.length, reservas });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/reservas/:id  (admin)
async function eliminarReserva(req, res, next) {
  try {
    const { id } = req.params;
    const eliminada = await Reserva.findByIdAndDelete(id);
    if (!eliminada) return res.status(404).json({ error: 'Reserva no encontrada' });
    res.json({ mensaje: 'Reserva eliminada', reserva: eliminada });
  } catch (err) {
    next(err);
  }
}

module.exports = { crearReserva, listarReservas, eliminarReserva };
