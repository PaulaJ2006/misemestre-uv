import { useState } from 'react';
import {
  notaAcumulada,
  porcentajeRestante,
  calcularEstado,
  mensajeEstado,
  semaforo,
} from '../lib/grades.js';
import SubjectForm from './SubjectForm.jsx';
import EvaluationForm from './EvaluationForm.jsx';
import TrafficLight from './TrafficLight.jsx';

/**
 * Tarjeta de una materia con sus cálculos, semáforo y evaluaciones.
 * Props:
 * - materia
 * - onEditarMateria(valor): { id, nombre, creditos, notaMeta }
 * - onEliminarMateria(id)
 * - onAgregarEvaluacion(valor): { nombre, porcentaje, nota }
 * - onEditarEvaluacion(valor): { id, nombre, porcentaje, nota }
 * - onEliminarEvaluacion(id)
 */
export default function SubjectCard({
  materia,
  onEditarMateria,
  onEliminarMateria,
  onAgregarEvaluacion,
  onEditarEvaluacion,
  onEliminarEvaluacion,
}) {
  const [editandoMateria, setEditandoMateria] = useState(false);
  const [agregando, setAgregando] = useState(false);
  const [evaluacionEnEdicion, setEvaluacionEnEdicion] = useState(null);

  const evaluaciones = materia.evaluaciones ?? [];
  const acumulada = notaAcumulada(evaluaciones);
  const restante = porcentajeRestante(evaluaciones);
  const estado = calcularEstado(materia);
  const mensaje = mensajeEstado(estado);

  function eliminarMateria() {
    if (window.confirm(`¿Seguro que deseas eliminar la materia "${materia.nombre}"?`)) {
      onEliminarMateria(materia.id);
    }
  }

  function eliminarEvaluacion(evaluacion) {
    if (window.confirm(`¿Seguro que deseas eliminar la evaluación "${evaluacion.nombre}"?`)) {
      onEliminarEvaluacion(evaluacion.id);
    }
  }

  return (
    <article className="subject-card" aria-label={`Materia ${materia.nombre}`}>
      {editandoMateria ? (
        <SubjectForm
          materia={materia}
          onGuardar={(valor) => {
            onEditarMateria({ ...valor, id: materia.id });
            setEditandoMateria(false);
          }}
          onCancelar={() => setEditandoMateria(false)}
        />
      ) : (
        <>
          <header>
            <h3>{materia.nombre}</h3>
            <TrafficLight color={semaforo(materia)} />
          </header>
          <dl>
            <div>
              <dt>Créditos</dt>
              <dd>{materia.creditos}</dd>
            </div>
            <div>
              <dt>Meta</dt>
              <dd>{Number(materia.notaMeta).toFixed(2)}</dd>
            </div>
            <div>
              <dt>Nota acumulada</dt>
              <dd>{acumulada.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Porcentaje restante</dt>
              <dd>{restante.toFixed(2)}%</dd>
            </div>
          </dl>
          <p className="needed-grade">
            {estado.estado === 'posible' ? `Nota necesaria: ${mensaje}` : mensaje}
          </p>
          <div className="card-actions">
            <button type="button" onClick={() => setEditandoMateria(true)}>
              Editar materia
            </button>
            <button type="button" onClick={eliminarMateria}>
              Eliminar materia
            </button>
          </div>
        </>
      )}

      <section aria-label="Evaluaciones">
        <h4>Evaluaciones</h4>
        {evaluaciones.length === 0 ? (
          <p>Aún no hay evaluaciones.</p>
        ) : (
          <ul>
            {evaluaciones.map((ev) => (
              <li key={ev.id}>
                {evaluacionEnEdicion === ev.id ? (
                  <EvaluationForm
                    evaluacion={ev}
                    otrasEvaluaciones={evaluaciones.filter((o) => o.id !== ev.id)}
                    onGuardar={(valor) => {
                      onEditarEvaluacion(valor);
                      setEvaluacionEnEdicion(null);
                    }}
                    onCancelar={() => setEvaluacionEnEdicion(null)}
                  />
                ) : (
                  <>
                    <span>
                      {ev.nombre} ({ev.porcentaje}%):{' '}
                      {ev.nota === null || ev.nota === undefined
                        ? 'Pendiente'
                        : Number(ev.nota).toFixed(1)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAgregando(false);
                        setEvaluacionEnEdicion(ev.id);
                      }}
                    >
                      Editar evaluación
                    </button>
                    <button type="button" onClick={() => eliminarEvaluacion(ev)}>
                      Eliminar evaluación
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {agregando ? (
          <EvaluationForm
            otrasEvaluaciones={evaluaciones}
            onGuardar={(valor) => {
              onAgregarEvaluacion(valor);
              setAgregando(false);
            }}
            onCancelar={() => setAgregando(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setEvaluacionEnEdicion(null);
              setAgregando(true);
            }}
          >
            Agregar evaluación
          </button>
        )}
      </section>
    </article>
  );
}
