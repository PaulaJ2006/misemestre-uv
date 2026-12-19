import { useState } from 'react';
import { validarEvaluacion } from '../lib/grades.js';

function aTexto(v) {
  return v === null || v === undefined ? '' : String(v);
}

/**
 * Formulario para crear o editar una evaluación.
 * Props:
 * - evaluacion: evaluación a editar (opcional)
 * - otrasEvaluaciones: demás evaluaciones de la materia (sin la que se edita)
 * - onGuardar(valor): recibe { nombre, porcentaje, nota } y, al editar, también id
 * - onCancelar(): cierra el formulario sin guardar
 */
export default function EvaluationForm({
  evaluacion,
  otrasEvaluaciones = [],
  onGuardar,
  onCancelar,
}) {
  const editando = Boolean(evaluacion);
  const [nombre, setNombre] = useState(evaluacion?.nombre ?? '');
  const [porcentaje, setPorcentaje] = useState(aTexto(evaluacion?.porcentaje));
  const [nota, setNota] = useState(aTexto(evaluacion?.nota));
  const [errores, setErrores] = useState({});

  function manejarEnvio(e) {
    e.preventDefault();
    const resultado = validarEvaluacion({ nombre, porcentaje, nota }, otrasEvaluaciones);
    if (!resultado.ok) {
      setErrores(resultado.errores);
      return;
    }
    setErrores({});
    onGuardar(editando ? { ...resultado.valor, id: evaluacion.id } : resultado.valor);
  }

  return (
    <form onSubmit={manejarEnvio} noValidate aria-label={editando ? 'Editar evaluación' : 'Agregar evaluación'}>
      <div>
        <label htmlFor="evaluacion-nombre">Nombre</label>
        <input
          id="evaluacion-nombre"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? 'evaluacion-nombre-error' : undefined}
        />
        {errores.nombre && (
          <p id="evaluacion-nombre-error" role="alert">{errores.nombre}</p>
        )}
      </div>

      <div>
        <label htmlFor="evaluacion-porcentaje">Porcentaje (%)</label>
        <input
          id="evaluacion-porcentaje"
          type="number"
          inputMode="numeric"
          min="1"
          max="100"
          step="1"
          value={porcentaje}
          onChange={(e) => setPorcentaje(e.target.value)}
          aria-invalid={Boolean(errores.porcentaje)}
          aria-describedby={errores.porcentaje ? 'evaluacion-porcentaje-error' : undefined}
        />
        {errores.porcentaje && (
          <p id="evaluacion-porcentaje-error" role="alert">{errores.porcentaje}</p>
        )}
      </div>

      <div>
        <label htmlFor="evaluacion-nota">Nota (opcional)</label>
        <input
          id="evaluacion-nota"
          type="number"
          inputMode="decimal"
          min="0"
          max="5"
          step="0.1"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          aria-invalid={Boolean(errores.nota)}
          aria-describedby="evaluacion-nota-ayuda"
        />
        <small id="evaluacion-nota-ayuda">Déjala vacía si aún no presentas la evaluación.</small>
        {errores.nota && (
          <p id="evaluacion-nota-error" role="alert">{errores.nota}</p>
        )}
      </div>

      <button type="submit">{editando ? 'Guardar cambios' : 'Agregar evaluación'}</button>
      {onCancelar && (
        <button type="button" onClick={onCancelar}>Cancelar</button>
      )}
    </form>
  );
}
