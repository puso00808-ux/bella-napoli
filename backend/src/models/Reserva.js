/**
 * Modelo Mongoose para las reservas del restaurante.
 * Campos: nombre, email, fecha, hora, personas.
 */
const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido'],
    },
    fecha: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
    },
    hora: {
      type: String,
      required: [true, 'La hora es obligatoria'],
      // Validación de formato HH:MM (24h)
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora inválida (formato HH:MM)'],
    },
    personas: {
      type: Number,
      required: [true, 'El número de personas es obligatorio'],
      min: [1, 'Debe ser al menos 1 persona'],
      max: [20, 'Máximo 20 personas por reserva'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reserva', reservaSchema);
