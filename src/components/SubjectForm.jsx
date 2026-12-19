import { useState } from 'react';
import { validarMateria } from '../lib/grades.js';

/**
 * Formulario para crear o editar una materia.
 * Props:
 * - materia (opcional): materia a editar. Sin ella, el formulario crea una nueva.
 * - onGuardar(valor): recibe { nombre, creditos, notaMeta } ya validados.
 * - onCancelar(): se llama al pulsar "Cancelar".
 */
export default function SubjectForm({ materia, onGuardar, onCancelar }) {
  const editando = Boolean(materia);
  const [nombre, setNombre] = useState(materia?.nombre ?? '');
  const [creditos, setCreditos] = useState(
    materia?.creditos !== undefined ? String(materia.creditos) : ''
  );
  const [notaMeta, setNotaMeta] = useState(
    materia?.notaMeta !== undefined ? String(materia.notaMeta) : '3.0'
  );
  const [errores, setErrores] = useState({});

  function manejarEnvio(evento) {
    evento.preventDefault();
    const resultado = validarMateria({ nombre, creditos, notaMeta });
    if (!resultado.ok) {
      setErrores(resultado.errores);
      return;
    }
    setErrores({});
    onGuardar?.(resultado.valor);
    if (!editando) {
      setNombre('');
      setCreditos('');
      setNotaMeta('3.0');
    }
  }

  return (
    <form className="subject-form" onSubmit={manejarEnvio} noValidate>
      <h2>{editando ? 'Editar materia' : 'Nueva materia'}</h2>

      <div className="field">
        <label htmlFor="materia-nombre">Nombre</label>
        <input
          id="materia-nombre"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? 'materia-nombre-error' : undefined}
        />
        {errores.nombre && (
          <p id="materia-nombre-error" className="field-error" role="alert">
            {errores.nombre}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="materia-creditos">Créditos</label>
        <input
          id="materia-creditos"
          type="number"
          inputMode="numeric"
          min="1"
          max="6"
          step="1"
          value={creditos}
          onChange={(e) => setCreditos(e.target.value)}
          aria-invalid={Boolean(errores.creditos)}
          aria-describedby={errores.creditos ? 'materia-creditos-error' : undefined}
        />
        {errores.creditos && (
          <p id="materia-creditos-error" className="field-error" role="alert">
            {errores.creditos}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="materia-meta">Nota meta</label>
        <input
          id="materia-meta"
          type="number"
          inputMode="decimal"
          min="3"
          max="5"
          step="0.1"
          value={notaMeta}
          onChange={(e) => setNotaMeta(e.target.value)}
          aria-invalid={Boolean(errores.notaMeta)}
          aria-describedby={errores.notaMeta ? 'materia-meta-error' : undefined}
        />
        {errores.notaMeta && (
          <p id="materia-meta-error" className="field-error" role="alert">
            {errores.notaMeta}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button type="submit">{editando ? 'Guardar cambios' : 'Agregar materia'}</button>
        {onCancelar && (
          <button type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
