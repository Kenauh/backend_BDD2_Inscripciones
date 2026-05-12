const { pool } = require('../config/db');

const MaestroModel = {

  async findAll() {
    const [rows] = await pool.query(
      `SELECT id, clave_empleado, nombre, apellido_p, apellido_m,
              email, departamento, activo, created_at
       FROM maestros
       ORDER BY apellido_p, nombre`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, clave_empleado, nombre, apellido_p, apellido_m,
              email, departamento, activo, created_at
       FROM maestros
       WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ clave_empleado, nombre, apellido_p, apellido_m, email, departamento }) {
    const [result] = await pool.query(
      `INSERT INTO maestros
         (clave_empleado, nombre, apellido_p, apellido_m, email, departamento)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [clave_empleado, nombre, apellido_p, apellido_m || null, email, departamento || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, { nombre, apellido_p, apellido_m, email, departamento, activo }) {
    await pool.query(
      `UPDATE maestros
       SET nombre = ?, apellido_p = ?, apellido_m = ?,
           email = ?, departamento = ?, activo = ?
       WHERE id = ?`,
      [nombre, apellido_p, apellido_m || null, email, departamento || null, activo, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query(
      'UPDATE maestros SET activo = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  },
};

module.exports = MaestroModel;
