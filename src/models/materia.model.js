const { pool } = require('../config/db');

const MateriaModel = {

  async findAll() {
    const [rows] = await pool.query(
      `SELECT id, clave, nombre, creditos, descripcion, activa, created_at
       FROM materias
       ORDER BY clave`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM materias WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ clave, nombre, creditos, descripcion }) {
    const [result] = await pool.query(
      `INSERT INTO materias (clave, nombre, creditos, descripcion)
       VALUES (?, ?, ?, ?)`,
      [clave, nombre, creditos, descripcion || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, { clave, nombre, creditos, descripcion, activa }) {
    await pool.query(
      `UPDATE materias
       SET clave = ?, nombre = ?, creditos = ?, descripcion = ?, activa = ?
       WHERE id = ?`,
      [clave, nombre, creditos, descripcion || null, activa, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query(
      'UPDATE materias SET activa = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  },
};

module.exports = MateriaModel;
