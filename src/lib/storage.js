const KEY = 'misemestre-uv:materias';

const esObjeto = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);
const esEntero = (v) => Number.isInteger(v);
const esTexto = (v) => typeof v === 'string' && v.trim() !== '';

function evaluacionValida(e) {
  return (
    esObjeto(e) &&
    typeof e.id === 'string' &&
    esTexto(e.nombre) &&
    esEntero(e.porcentaje) &&
    e.porcentaje >= 1 &&
    e.porcentaje <= 100 &&
    (e.nota === null || (esNumero(e.nota) && e.nota >= 0 && e.nota <= 5))
  );
}

function materiaValida(m) {
  return (
    esObjeto(m) &&
    typeof m.id === 'string' &&
    esTexto(m.nombre) &&
    esEntero(m.creditos) &&
    m.creditos >= 1 &&
    m.creditos <= 6 &&
    esNumero(m.notaMeta) &&
    m.notaMeta >= 3 &&
    m.notaMeta <= 5 &&
    Array.isArray(m.evaluaciones) &&
    m.evaluaciones.every(evaluacionValida)
  );
}

/** Lee las materias guardadas. Devuelve [] si no hay datos o son inválidos. Nunca lanza. */
export function load() {
  try {
    const crudo = localStorage.getItem(KEY);
    if (crudo === null) return [];
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos) || !datos.every(materiaValida)) return [];
    return datos;
  } catch {
    return [];
  }
}

/** Guarda las materias. Devuelve true si se guardó y false si localStorage falló (cuota o acceso denegado). */
export function save(materias) {
  try {
    localStorage.setItem(KEY, JSON.stringify(materias));
    return true;
  } catch {
    // La app sigue funcionando sin persistencia; quien llama decide si avisa.
    return false;
  }
}
