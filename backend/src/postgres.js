import pg from 'pg';
import { readFileSync } from 'node:fs';

const { Pool } = pg;

export async function openPostgres(connectionString) {

  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000
  });

  pool.on('error', error => {
    console.error('Error de conexión PostgreSQL:', error.code);
  });

  try {
    const schema = readFileSync(
      new URL('./schema-postgres.sql', import.meta.url),
      'utf8'
    );

    await pool.query(schema);
    console.log('Base de datos PostgreSQL inicializada.');

  } catch (error) {
    await pool.end();
    throw error;
  }

  const valores = r => [
    r.nombre,
    r.categoria,
    r.urgencia,
    r.descripcion,
    r.estado,
    r.responsable
  ];

  const repository = {

    async list(limit, offset) {
      const resultado = await pool.query(
        'SELECT * FROM rescates ORDER BY id DESC LIMIT $1 OFFSET $2',
        [limit, offset]
      );

      const conteo = await pool.query(
        'SELECT COUNT(*) AS total FROM rescates'
      );

      return {
        datos: resultado.rows,
        total: Number(conteo.rows[0].total),
        limite: limit,
        desplazamiento: offset
      };
    },

    async get(id) {
      const resultado = await pool.query(
        'SELECT * FROM rescates WHERE id = $1',
        [id]
      );

      return resultado.rows[0];
    },

    async create(r) {
      const resultado = await pool.query(
        `INSERT INTO rescates
        (nombre, categoria, urgencia, descripcion, estado, responsable)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        valores(r)
      );

      return resultado.rows[0];
    },

    async update(id, r) {
      const resultado = await pool.query(
        `UPDATE rescates SET
          nombre = $1,
          categoria = $2,
          urgencia = $3,
          descripcion = $4,
          estado = $5,
          responsable = $6,
          actualizado_en = NOW()
        WHERE id = $7
        RETURNING *`,
        [...valores(r), id]
      );

      return resultado.rows[0];
    },

    async delete(id) {
      const resultado = await pool.query(
        'DELETE FROM rescates WHERE id = $1',
        [id]
      );

      return resultado.rowCount > 0;
    }
  };

  return {
    repository,
    checkHealth: () => pool.query('SELECT 1'),
    close: () => pool.end()
  };
}