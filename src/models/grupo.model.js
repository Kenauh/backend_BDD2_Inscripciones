const { pool } = require('../config/db');

const GrupoModel = {

  /**
   * Lista grupos enriquecida con nombre de materia y maestro.
   * Filtra por ciclo_escolar de forma opcional.
   */
  async findAll(ciclo_escolar = null) {
    const where  = ciclo_escolar ? 'WHERE g.ciclo_escolar = ?' : '';
    const params = ciclo_escolar ? [ciclo_escolar] : [];

    const [rows] = await pool.query(
      `SELECT
         g.id,
         g.clave_grupo,
         g.ciclo_escolar,
         g.cupo_maximo,
         g.cupo_actual,
         (g.cupo_maximo - g.cupo_actual) AS cupo_disponible,
         g.dias_semana,
         g.hora_inicio,
         g.hora_fin,
         g.salon,
         g.activo,
         m.id         AS materia_id,
         m.clave      AS materia_clave,
         m.nombre     AS materia_nombre,
         m.creditos,
         ma.id        AS maestro_id,
         CONCAT(ma.nombre, ' ', ma.apellido_p) AS maestro_nombre
       FROM grupos g
       JOIN materias m  ON m.id = g.materia_id
       JOIN maestros ma ON ma.id = g.maestro_id
       ${where}
       ORDER BY g.ciclo_escolar DESC, m.nombre, g.clave_grupo`,
      params
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT
         g.*,
         m.clave  AS materia_clave,
         m.nombre AS materia_nombre,
         m.creditos,
         CONCAT(ma.nombre, ' ', ma.apellido_p) AS maestro_nombre
       FROM grupos g
       JOIN materias m  ON m.id = g.materia_id
       JOIN maestros ma ON ma.id = g.maestro_id
       WHERE g.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ clave_grupo, materia_id, maestro_id, ciclo_escolar,
                 cupo_maximo, dias_semana, hora_inicio, hora_fin, salon }) {
    const [result] = await pool.query(
      `INSERT INTO grupos
         (clave_grupo, materia_id, maestro_id, ciclo_escolar,
          cupo_maximo, dias_semana, hora_inicio, hora_fin, salon)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [clave_grupo, materia_id, maestro_id, ciclo_escolar,
       cupo_maximo, dias_semana, hora_inicio, hora_fin, salon]
    );
    return this.findById(result.insertId);
  },

  async update(id, { clave_grupo, materia_id, maestro_id, ciclo_escolar,
                     cupo_maximo, dias_semana, hora_inicio, hora_fin, salon, activo }) {
    await pool.query(
      `UPDATE grupos
       SET clave_grupo = ?, materia_id = ?, maestro_id = ?,
           ciclo_escolar = ?, cupo_maximo = ?, dias_semana = ?,
           hora_inicio = ?, hora_fin = ?, salon = ?, activo = ?
       WHERE id = ?`,
      [clave_grupo, materia_id, maestro_id, ciclo_escolar,
       cupo_maximo, dias_semana, hora_inicio, hora_fin, salon, activo, id]
    );
    return this.findById(id);
  },

  /** Incrementa/decrementa cupo_actual de forma atómica */
  async updateCupo(id, delta, conn = pool) {
    const [result] = await conn.query(
      `UPDATE grupos
       SET cupo_actual = cupo_actual + ?
       WHERE id = ?
         AND cupo_actual + ? >= 0
         AND cupo_actual + ? <= cupo_maximo`,
      [delta, id, delta, delta]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query(
      'UPDATE grupos SET activo = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  },
};

module.exports = GrupoModel;
