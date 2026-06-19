const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: false, // solo el script de migración lo necesita (usa su propia conexión)
});

// Pequeño wrapper para que el resto del código siga llamando pool.query(sql, params)
// y recibiendo .rows, igual que con 'pg', y así no tener que tocar las rutas.
const wrappedPool = {
  query: async (sql, params = []) => {
    const [rows] = await pool.query(sql, params);
    return { rows };
  },
  raw: pool,
};

module.exports = { pool: wrappedPool };
