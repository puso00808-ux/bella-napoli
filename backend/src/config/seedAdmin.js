/**
 * Crea un usuario administrador por defecto si no existe ninguno.
 * Las credenciales se leen desde las variables de entorno ADMIN_EMAIL / ADMIN_PASSWORD.
 */
const User = require('../models/User');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const nombre = process.env.ADMIN_NOMBRE || 'Administrador';

  if (!email || !password) {
    console.warn('⚠️  ADMIN_EMAIL/ADMIN_PASSWORD no definidos: no se creará admin por defecto.');
    return;
  }

  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) return;

  const passwordHash = await User.hashPassword(password);
  await User.create({ nombre, email, passwordHash, role: 'admin' });
  console.log(`👤 Admin por defecto creado: ${email}`);
}

module.exports = seedAdmin;
