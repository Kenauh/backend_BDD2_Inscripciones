const mysql = require('mysql2/promise');

// Pool de conexiones: reutiliza conexiones en lugar de abrir
// una nueva por cada query (crítico bajo carga concurrente).
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               process.env.DB_PORT     || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'inscripciones_universitarias',
  connectionLimit:    process.env.DB_POOL_LIMIT || 10,
  waitForConnections: true,
  queueLimit:         0,
  // Devuelve fechas como strings, no como objetos Date de JS
  dateStrings:        true,
  // Convierte columnas TINYINT(1) a Boolean de JS
  typeCast(field, next) {
    if (field.type === 'TINY' && field.length === 1) {
      return field.string() === '1';
    }
    return next();
  },
});

/**
 * Verifica la conexión al arrancar el servidor.
 * Falla rápido si la BD no está disponible.
 */
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Conexión a MySQL establecida correctamente.');
    conn.release();
  } catch (err) {
    console.error('❌ Error al conectar con MySQL:', err.message);
    process.exit(1);   // No tiene sentido correr sin BD
  }
}

module.exports = { pool, testConnection };
