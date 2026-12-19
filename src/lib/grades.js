// Cálculos puros de notas. Sin acceso a localStorage, DOM ni React.

/** Redondea a 2 decimales. */
export function redondear2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Evaluaciones calificadas: nota distinta de null (0.0 cuenta como calificada). */
function calificadas(evaluaciones) {
  return (evaluaciones ?? []).filter(
    (e) => e.nota !== null && e.nota !== undefined
  );
}

/** Suma de (nota × porcentaje) / 100 sobre las evaluaciones calificadas. */
export function notaAcumulada(evaluaciones) {
  return calificadas(evaluaciones).reduce(
    (suma, e) => suma + (e.nota * e.porcentaje) / 100,
    0
  );
}

/** 100 menos la suma de porcentajes de las evaluaciones calificadas. */
export function porcentajeRestante(evaluaciones) {
  const evaluado = calificadas(evaluaciones).reduce(
    (suma, e) => suma + e.porcentaje,
    0
  );
  return 100 - evaluado;
}

/** Una materia es completa cuando el 100% está evaluado. */
export function esCompleta(evaluaciones) {
  return porcentajeRestante(evaluaciones) === 0;
}

/**
 * Estado de la meta de una materia.
 * Devuelve { estado: 'alcanzada' | 'imposible' | 'posible', notaNecesaria }.
 * notaNecesaria solo es un número (2 decimales) cuando el estado es 'posible'.
 */
export function calcularEstado(materia) {
  const evaluaciones = materia?.evaluaciones ?? [];
  const meta = materia?.notaMeta;
  const acumulada = notaAcumulada(evaluaciones);
  const restante = porcentajeRestante(evaluaciones);

  // Sin porcentaje restante no se divide: se compara directamente.
  if (restante === 0) {
    return {
      // Se redondea para absorber el error de punto flotante (4.3999999999999995 vs 4.4).
      estado: redondear2(acumulada) >= redondear2(meta) ? 'alcanzada' : 'imposible',
      notaNecesaria: null,
    };
  }

  const necesaria = redondear2((meta - acumulada) / (restante / 100));
  if (necesaria <= 0) return { estado: 'alcanzada', notaNecesaria: null };
  if (necesaria > 5.0) return { estado: 'imposible', notaNecesaria: null };
  return { estado: 'posible', notaNecesaria: necesaria };
}

/** Mensaje en español para el resultado de calcularEstado. */
export function mensajeEstado(resultado) {
  if (resultado.estado === 'alcanzada') return '¡Meta alcanzada!';
  if (resultado.estado === 'imposible') return 'Ya no es posible alcanzar la meta';
  return resultado.notaNecesaria.toFixed(2);
}

/** Semáforo de riesgo: 'verde' | 'amarillo' | 'rojo'. */
export function semaforo(materia) {
  const { estado, notaNecesaria } = calcularEstado(materia);
  if (estado === 'alcanzada') return 'verde';
  if (estado === 'imposible') return 'rojo';
  if (notaNecesaria <= 3.0) return 'verde';
  if (notaNecesaria <= 4.0) return 'amarillo';
  return 'rojo';
}

/**
 * Promedio del semestre ponderado por créditos, solo con materias completas.
 * Devuelve null si ninguna materia está completa.
 */
export function promedioSemestre(materias) {
  const completas = (materias ?? []).filter((m) => esCompleta(m.evaluaciones));
  const totalCreditos = completas.reduce((s, m) => s + m.creditos, 0);
  if (completas.length === 0 || totalCreditos === 0) return null;
  const ponderado = completas.reduce(
    (s, m) => s + notaAcumulada(m.evaluaciones) * m.creditos,
    0
  );
  return ponderado / totalCreditos;
}

// ---------------------------------------------------------------------------
// Validaciones (tarea 2.9)
// ---------------------------------------------------------------------------

function _esVacio(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

// Convierte a número; devuelve NaN si no es un número finito.
function _aNumero(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }
  return NaN;
}

export function validarMateria({ nombre, creditos, notaMeta } = {}) {
  const errores = {};
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (nombreLimpio === '') {
    errores.nombre = 'El nombre de la materia es obligatorio.';
  }

  const cred = _aNumero(creditos);
  if (!Number.isInteger(cred) || cred < 1 || cred > 6) {
    errores.creditos = 'Los créditos deben ser un número entero entre 1 y 6.';
  }

  const meta = _esVacio(notaMeta) ? 3.0 : _aNumero(notaMeta);
  if (!Number.isFinite(meta) || meta < 3.0 || meta > 5.0) {
    errores.notaMeta = 'La nota meta debe estar entre 3.0 y 5.0.';
  }

  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return { ok: true, valor: { nombre: nombreLimpio, creditos: cred, notaMeta: meta } };
}

export function validarEvaluacion({ nombre, porcentaje, nota } = {}, otrasEvaluaciones = []) {
  const errores = {};
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (nombreLimpio === '') {
    errores.nombre = 'El nombre de la evaluación es obligatorio.';
  }

  const pct = _aNumero(porcentaje);
  if (!Number.isInteger(pct) || pct < 1 || pct > 100) {
    errores.porcentaje = 'El porcentaje debe ser un número entero entre 1 y 100.';
  }

  let notaValor = null;
  if (!_esVacio(nota)) {
    notaValor = _aNumero(nota);
    if (!Number.isFinite(notaValor) || notaValor < 0 || notaValor > 5.0) {
      errores.nota = 'La nota debe estar entre 0.0 y 5.0.';
    }
  }

  if (!errores.porcentaje) {
    // Cuentan todas las evaluaciones, también las pendientes (sin nota).
    const usado = (otrasEvaluaciones || []).reduce((s, e) => s + (Number(e.porcentaje) || 0), 0);
    if (usado + pct > 100) {
      const disponible = Math.max(0, 100 - usado);
      errores.porcentaje = `La suma de porcentajes no puede superar 100. Porcentaje disponible: ${disponible}%.`;
    }
  }

  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return { ok: true, valor: { nombre: nombreLimpio, porcentaje: pct, nota: notaValor } };
}
