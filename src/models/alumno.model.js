const { pool } = require('../config/db');

const AlumnoModel = {

  async findAll() {
    const [rows] = await pool.query(
      `SELECT id, matricula, nombre, apellido_p, apellido_m,
              email, carrera, semestre, activo, created_at
       FROM alumnos
       ORDER BY apellido_p, apellido_m, nombre`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, matricula, nombre, apellido_p, apellido_m,
              email, carrera, semestre, activo, created_at
       FROM alumnos
       WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findByMatricula(matricula) {
    const [rows] = await pool.query(
      'SELECT * FROM alumnos WHERE matricula = ?',
      [matricula]
    );
    return rows[0] || null;
  },

  async create({ matricula, nombre, apellido_p, apellido_m, email, carrera, semestre }) {
    const [result] = await pool.query(
      `INSERT INTO alumnos
         (matricula, nombre, apellido_p, apellido_m, email, carrera, semestre)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [matricula, nombre, apellido_p, apellido_m || null, email, carrera, semestre || 1]
    );
    return this.findById(result.insertId);
  },

  async update(id, { nombre, apellido_p, apellido_m, email, carrera, semestre, activo }) {
    await pool.query(
      `UPDATE alumnos
       SET nombre = ?, apellido_p = ?, apellido_m = ?,
           email = ?, carrera = ?, semestre = ?, activo = ?
       WHERE id = ?`,
      [nombre, apellido_p, apellido_m || null, email, carrera, semestre, activo, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    // Baja lógica: nunca borramos físicamente
    const [result] = await pool.query(
      'UPDATE alumnos SET activo = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  },
};

module.exports = AlumnoModel;
