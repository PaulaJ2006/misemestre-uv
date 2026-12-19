# Requirements Document

## Introduction

"Seguimiento de notas con semáforo de riesgo" es una funcionalidad de MiSemestre UV, app web para estudiantes de la Universidad del Valle Sede Tuluá. Permite registrar materias (con créditos y nota meta) y sus evaluaciones (porcentaje y nota opcional), calcular la nota acumulada, el porcentaje restante y la nota necesaria para alcanzar la meta, mostrar un semáforo de riesgo por materia y calcular el promedio del semestre ponderado por créditos. Los datos se guardan en localStorage. La interfaz y todos los textos visibles están en español. Las notas usan la escala 0.0 a 5.0.

## Glossary

- **App**: La aplicación web MiSemestre UV.
- **Materia**: Asignatura del semestre con nombre, créditos y nota meta.
- **Evaluación**: Actividad evaluable de una Materia con nombre, porcentaje y nota opcional.
- **Créditos**: Entero de 1 a 6 que indica el peso de una Materia en el Promedio del Semestre.
- **Nota Meta**: Nota objetivo de una Materia, entre 3.0 y 5.0. Su valor por defecto es 3.0.
- **Nota de Evaluación**: Número de 0.0 a 5.0 de una Evaluación. Si está vacía, la Evaluación está pendiente.
- **Evaluación Calificada**: Evaluación que tiene Nota de Evaluación.
- **Nota Acumulada**: Suma de (nota × porcentaje) / 100 sobre las Evaluaciones Calificadas de una Materia.
- **Porcentaje Restante**: 100 menos la suma de los porcentajes de las Evaluaciones Calificadas de una Materia.
- **Nota Necesaria**: (Nota Meta − Nota Acumulada) / (Porcentaje Restante / 100), redondeada a 2 decimales.
- **Semáforo**: Indicador de riesgo de una Materia con valores verde, amarillo o rojo.
- **Materia Completa**: Materia cuyo Porcentaje Restante es 0, es decir, con el 100% evaluado.
- **Promedio del Semestre**: Promedio de las Notas Acumuladas de las Materias Completas, ponderado por Créditos.
- **Módulo de Cálculo**: Conjunto de funciones puras en `src/lib/grades.js`.
- **Almacenamiento**: Persistencia en localStorage gestionada en `src/lib/storage.js`.

## Requirements

### Requirement 1: Gestión de materias

**User Story:** Como estudiante, quiero crear, editar y eliminar materias, para llevar el registro de mi semestre.

#### Acceptance Criteria

1. WHEN el usuario envía el formulario de una Materia con nombre, Créditos y Nota Meta válidos, THE App SHALL crear la Materia y mostrarla en la lista.
2. THE App SHALL asignar 3.0 como Nota Meta cuando el usuario no indica un valor al crear una Materia.
3. IF el nombre de la Materia está vacío o contiene solo espacios, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
4. IF los Créditos no son un entero entre 1 y 6, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
5. IF la Nota Meta no está entre 3.0 y 5.0, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
6. WHEN el usuario edita una Materia con datos válidos, THE App SHALL actualizar la Materia y recalcular sus resultados.
7. WHEN el usuario confirma la eliminación de una Materia, THE App SHALL eliminar la Materia y todas sus Evaluaciones.
8. WHEN el usuario cancela la confirmación de eliminación, THE App SHALL conservar la Materia sin cambios.

### Requirement 2: Gestión de evaluaciones

**User Story:** Como estudiante, quiero registrar las evaluaciones de cada materia, para controlar mis notas y pesos.

#### Acceptance Criteria

1. WHEN el usuario envía el formulario de una Evaluación con nombre y porcentaje válidos, THE App SHALL agregar la Evaluación a la Materia.
2. WHERE el usuario deja vacía la Nota de Evaluación, THE App SHALL guardar la Evaluación como pendiente.
3. IF el nombre de la Evaluación está vacío o contiene solo espacios, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
4. IF el porcentaje no es un entero entre 1 y 100, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
5. IF la Nota de Evaluación ingresada no está entre 0.0 y 5.0, THEN THE App SHALL rechazar el formulario y mostrar un mensaje de error en español.
6. IF la suma de porcentajes de todas las Evaluaciones de la Materia, incluida la nueva o editada, supera 100, THEN THE App SHALL rechazar el cambio y mostrar un mensaje de error en español.
7. WHEN el usuario edita una Evaluación con datos válidos, THE App SHALL actualizar la Evaluación y recalcular los resultados de la Materia.
8. WHEN el usuario elimina una Evaluación, THE App SHALL quitarla de la Materia y recalcular los resultados de la Materia.

### Requirement 3: Nota acumulada y porcentaje restante

**User Story:** Como estudiante, quiero ver mi nota acumulada y el porcentaje restante, para saber cómo voy en cada materia.

#### Acceptance Criteria

1. THE Módulo de Cálculo SHALL calcular la Nota Acumulada como la suma de (nota × porcentaje) / 100 de las Evaluaciones Calificadas.
2. THE Módulo de Cálculo SHALL calcular el Porcentaje Restante como 100 menos la suma de los porcentajes de las Evaluaciones Calificadas.
3. IF una Materia no tiene Evaluaciones Calificadas, THEN THE Módulo de Cálculo SHALL devolver una Nota Acumulada de 0 y un Porcentaje Restante de 100.
4. THE App SHALL mostrar la Nota Acumulada con 2 decimales y el Porcentaje Restante en cada Materia.

### Requirement 4: Nota necesaria

**User Story:** Como estudiante, quiero saber qué nota necesito en lo que me falta, para planear mi esfuerzo.

#### Acceptance Criteria

1. THE Módulo de Cálculo SHALL calcular la Nota Necesaria como (Nota Meta − Nota Acumulada) / (Porcentaje Restante / 100), redondeada a 2 decimales.
2. WHEN la Nota Necesaria es menor o igual a 0, THE App SHALL mostrar el mensaje "¡Meta alcanzada!".
3. WHEN la Nota Necesaria es mayor que 5.0, THE App SHALL mostrar el mensaje "Ya no es posible alcanzar la meta".
4. WHEN la Nota Necesaria está entre 0 (exclusivo) y 5.0 (inclusive), THE App SHALL mostrar la Nota Necesaria con 2 decimales.
5. IF el Porcentaje Restante es 0 y la Nota Acumulada es menor que la Nota Meta, THEN THE Módulo de Cálculo SHALL tratar la meta como imposible de alcanzar sin realizar una división por cero.
6. IF el Porcentaje Restante es 0 y la Nota Acumulada es mayor o igual que la Nota Meta, THEN THE Módulo de Cálculo SHALL tratar la meta como alcanzada.

### Requirement 5: Semáforo de riesgo

**User Story:** Como estudiante, quiero un semáforo por materia, para identificar rápido cuáles están en riesgo.

#### Acceptance Criteria

1. WHEN la meta de la Materia ya se alcanzó, THE App SHALL mostrar el Semáforo en verde.
2. WHEN la Nota Necesaria es mayor que 0 y menor o igual a 3.0, THE App SHALL mostrar el Semáforo en verde.
3. WHEN la Nota Necesaria es mayor que 3.0 y menor o igual a 4.0, THE App SHALL mostrar el Semáforo en amarillo.
4. WHEN la Nota Necesaria es mayor que 4.0, THE App SHALL mostrar el Semáforo en rojo.
5. WHEN la meta ya no es posible de alcanzar, THE App SHALL mostrar el Semáforo en rojo.
6. THE App SHALL mostrar junto al Semáforo una etiqueta de texto en español que no dependa solo del color.

### Requirement 6: Promedio del semestre

**User Story:** Como estudiante, quiero ver el promedio del semestre ponderado por créditos, para conocer mi desempeño global.

#### Acceptance Criteria

1. THE Módulo de Cálculo SHALL calcular el Promedio del Semestre como la suma de (Nota Acumulada × Créditos) dividida entre la suma de Créditos, usando solo Materias Completas.
2. THE App SHALL mostrar el Promedio del Semestre con 2 decimales.
3. IF ninguna Materia es Completa, THEN THE App SHALL mostrar el mensaje "Aún sin materias completas".
4. WHEN cambia una Materia o una Evaluación, THE App SHALL recalcular el Promedio del Semestre.

### Requirement 7: Persistencia en localStorage

**User Story:** Como estudiante, quiero que mis datos se conserven al recargar la página, para no perder mi información.

#### Acceptance Criteria

1. WHEN cambia una Materia o una Evaluación, THE Almacenamiento SHALL guardar todas las Materias y sus Evaluaciones en localStorage.
2. WHEN la App se carga, THE Almacenamiento SHALL recuperar las Materias y Evaluaciones guardadas y la App SHALL mostrarlas.
3. IF localStorage no contiene datos guardados, THEN THE App SHALL iniciar con una lista de Materias vacía.
4. IF los datos guardados en localStorage no son un JSON válido o no tienen la estructura esperada, THEN THE Almacenamiento SHALL devolver una lista vacía sin interrumpir la App.
5. FOR ALL listas válidas de Materias, guardar y luego recuperar SHALL producir una lista equivalente a la original.

### Requirement 8: Pruebas unitarias de cálculos

**User Story:** Como desarrollador, quiero pruebas unitarias de los cálculos, para garantizar que los resultados sean correctos.

#### Acceptance Criteria

1. THE Módulo de Cálculo SHALL no acceder a localStorage, al DOM ni al estado de React.
2. THE Módulo de Cálculo SHALL tener pruebas unitarias con Vitest para Nota Acumulada, Porcentaje Restante, Nota Necesaria, Semáforo y Promedio del Semestre.
3. THE pruebas unitarias SHALL cubrir una Materia sin Evaluaciones.
4. THE pruebas unitarias SHALL cubrir una Materia con el 100% evaluado.
5. THE pruebas unitarias SHALL cubrir una meta imposible de alcanzar.
6. THE pruebas unitarias SHALL cubrir una meta ya alcanzada.
7. THE pruebas unitarias SHALL cubrir el Promedio del Semestre sin Materias Completas.
