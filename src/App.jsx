import { useEffect, useState } from 'react';
import { load, save } from './lib/storage.js';
import { promedioSemestre, esCompleta } from './lib/grades.js';
import SubjectForm from './components/SubjectForm.jsx';
import SubjectCard from './components/SubjectCard.jsx';
import SemesterSummary from './components/SemesterSummary.jsx';

export default function App() {
  const [materias, setMaterias] = useState(() => load());
  const [errorGuardado, setErrorGuardado] = useState(false);

  useEffect(() => {
    setErrorGuardado(!save(materias));
  }, [materias]);

  const actualizarMateria = (id, cambio) =>
    setMaterias((actuales) => actuales.map((m) => (m.id === id ? cambio(m) : m)));

  function agregarMateria(valor) {
    setMaterias((actuales) => [
      ...actuales,
      { ...valor, id: crypto.randomUUID(), evaluaciones: [] },
    ]);
  }

  function editarMateria({ id, nombre, creditos, notaMeta }) {
    // Conserva las evaluaciones existentes.
    actualizarMateria(id, (m) => ({ ...m, nombre, creditos, notaMeta }));
  }

  function eliminarMateria(id) {
    setMaterias((actuales) => actuales.filter((m) => m.id !== id));
  }

  function agregarEvaluacion(materiaId, valor) {
    actualizarMateria(materiaId, (m) => ({
      ...m,
      evaluaciones: [...m.evaluaciones, { ...valor, id: crypto.randomUUID() }],
    }));
  }

  function editarEvaluacion(materiaId, valor) {
    actualizarMateria(materiaId, (m) => ({
      ...m,
      evaluaciones: m.evaluaciones.map((e) => (e.id === valor.id ? { ...e, ...valor } : e)),
    }));
  }

  function eliminarEvaluacion(materiaId, evaluacionId) {
    actualizarMateria(materiaId, (m) => ({
      ...m,
      evaluaciones: m.evaluaciones.filter((e) => e.id !== evaluacionId),
    }));
  }

  const promedio = promedioSemestre(materias);
  const completas = materias.filter((m) => esCompleta(m.evaluaciones)).length;

  return (
    <main>
      <header className="app-header">
        <h1>MiSemestre UV 🎓</h1>
        <p>Lleva el control de tus notas y sabe cuánto necesitas para aprobar.</p>
      </header>
      {errorGuardado && (
        <p className="save-warning" role="alert">
          No se pudieron guardar los cambios en este navegador. Tus datos se perderán al cerrar
          la página.
        </p>
      )}
      <SemesterSummary promedio={promedio} />
      {promedio !== null && (
        <p>
          Calculado con {completas} {completas === 1 ? 'materia completa' : 'materias completas'}.
        </p>
      )}
      <SubjectForm onGuardar={agregarMateria} />
      <section aria-label="Materias">
        <h2>Materias</h2>
        {materias.length === 0 ? (
          <p>Aún no has agregado materias.</p>
        ) : (
          materias.map((materia) => (
            <SubjectCard
              key={materia.id}
              materia={materia}
              onEditarMateria={editarMateria}
              onEliminarMateria={eliminarMateria}
              onAgregarEvaluacion={(valor) => agregarEvaluacion(materia.id, valor)}
              onEditarEvaluacion={(valor) => editarEvaluacion(materia.id, valor)}
              onEliminarEvaluacion={(evId) => eliminarEvaluacion(materia.id, evId)}
            />
          ))
        )}
      </section>
    </main>
  );
}
