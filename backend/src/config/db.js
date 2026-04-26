/**
 * Conexión a MongoDB usando Mongoose.
 * Lee la URI desde MONGODB_URI.
 */
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI no está definida en el entorno');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri);
  console.log('✅ Conectado a MongoDB');

  mongoose.connection.on('error', (err) => {
    console.error('Error de MongoDB:', err.message);
  });
}

module.exports = connectDB;
