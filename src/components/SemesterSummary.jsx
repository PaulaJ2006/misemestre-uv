export default function SemesterSummary({ promedio }) {
  return (
    <section className="semester-summary" aria-label="Resumen del semestre">
      <h2>Promedio del semestre</h2>
      {promedio === null || promedio === undefined ? (
        <p>Aún sin materias completas</p>
      ) : (
        <p>{promedio.toFixed(2)}</p>
      )}
    </section>
  );
}
