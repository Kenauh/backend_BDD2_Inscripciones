/**
 * ╔══════════════════════════════════════════════════════════╗
 *  ALGORITMO DE VALIDACIÓN DE HORARIOS
 *  Detecta empalmes (overlaps) entre el grupo candidato
 *  y los grupos en los que el alumno ya está inscrito.
 *
 *  Complejidad: O(n) donde n = grupos actuales del alumno.
 * ╚══════════════════════════════════════════════════════════╝
 */

/**
 * Convierte "HH:MM:SS" o "HH:MM" a minutos desde medianoche.
 * Facilita la comparación aritmética de horarios.
 *
 * @param {string} timeStr  - ej. "08:30:00" | "14:00"
 * @returns {number}        - minutos totales (ej. 510 para 08:30)
 */
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Determina si dos intervalos de tiempo se traslapan.
 *
 * Teorema del intervalo: dos intervalos [A_start, A_end) y
 * [B_start, B_end) se solapan si y solo si:
 *   A_start < B_end  AND  B_start < A_end
 *
 * Nota: usamos < estricto para permitir que un grupo termine
 * exactamente cuando el siguiente empieza (back-to-back).
 *
 * @param {string} startA - hora inicio grupo A "HH:MM:SS"
 * @param {string} endA   - hora fin   grupo A "HH:MM:SS"
 * @param {string} startB - hora inicio grupo B "HH:MM:SS"
 * @param {string} endB   - hora fin   grupo B "HH:MM:SS"
 * @returns {boolean}
 */
function timeOverlap(startA, endA, startB, endB) {
  const sA = timeToMinutes(startA);
  const eA = timeToMinutes(endA);
  const sB = timeToMinutes(startB);
  const eB = timeToMinutes(endB);

  return sA < eB && sB < eA;
}

/**
 * Parsea el campo dias_semana (MySQL SET almacenado como string
 * separado por comas) y devuelve un Set de JS para O(1) lookups.
 *
 * @param {string} diasStr - ej. "LUN,MIE,VIE"
 * @returns {Set<string>}
 */
function parseDays(diasStr) {
  if (!diasStr) return new Set();
  return new Set(diasStr.split(',').map(d => d.trim().toUpperCase()));
}

/**
 * Verifica si dos grupos comparten al menos un día de la semana.
 *
 * @param {string} diasA - días del grupo A "LUN,MIE,VIE"
 * @param {string} diasB - días del grupo B "MAR,JUE"
 * @returns {boolean}
 */
function daysOverlap(diasA, diasB) {
  const setA = parseDays(diasA);
  const setB = parseDays(diasB);

  // Itera el set más pequeño para mayor eficiencia
  const [smaller, larger] = setA.size <= setB.size
    ? [setA, setB]
    : [setB, setA];

  for (const day of smaller) {
    if (larger.has(day)) return true;
  }
  return false;
}

/**
 * ─────────────────────────────────────────────────────────
 *  FUNCIÓN PRINCIPAL DE VALIDACIÓN
 * ─────────────────────────────────────────────────────────
 *
 * Evalúa si el grupoCandidato puede ser inscrito por el alumno
 * sin generar empalme con su horario actual.
 *
 * @param {Object}   grupoCandidato          - Grupo que se quiere inscribir
 * @param {string}   grupoCandidato.dias_semana
 * @param {string}   grupoCandidato.hora_inicio
 * @param {string}   grupoCandidato.hora_fin
 * @param {string}   grupoCandidato.clave_grupo
 * @param {Object[]} gruposInscritos         - Grupos activos actuales del alumno
 *
 * @returns {{ valid: boolean, conflict: Object|null }}
 *   - valid:    true si no hay empalme
 *   - conflict: el grupo con el que choca (null si no hay conflicto)
 */
function validateSchedule(grupoCandidato, gruposInscritos) {
  for (const grupoExistente of gruposInscritos) {
    const hayDiasComunes = daysOverlap(
      grupoCandidato.dias_semana,
      grupoExistente.dias_semana
    );

    if (!hayDiasComunes) continue;  // Sin días en común → no puede haber empalme

    const hayEmpalme = timeOverlap(
      grupoCandidato.hora_inicio,
      grupoCandidato.hora_fin,
      grupoExistente.hora_inicio,
      grupoExistente.hora_fin
    );

    if (hayEmpalme) {
      return {
        valid: false,
        conflict: {
          grupo_id:    grupoExistente.id,
          clave_grupo: grupoExistente.clave_grupo,
          materia:     grupoExistente.materia_nombre,
          dias:        grupoExistente.dias_semana,
          horario:     `${grupoExistente.hora_inicio} - ${grupoExistente.hora_fin}`,
        },
      };
    }
  }

  return { valid: true, conflict: null };
}

/**
 * Valida si el grupo tiene cupo disponible.
 *
 * @param {Object} grupo
 * @param {number} grupo.cupo_maximo
 * @param {number} grupo.cupo_actual
 * @returns {{ valid: boolean, disponible: number }}
 */
function validateCapacity(grupo) {
  const disponible = grupo.cupo_maximo - grupo.cupo_actual;
  return {
    valid:      disponible > 0,
    disponible,
  };
}

module.exports = {
  validateSchedule,
  validateCapacity,
  timeToMinutes,   // Exportado para pruebas unitarias
  daysOverlap,     // Exportado para pruebas unitarias
};
