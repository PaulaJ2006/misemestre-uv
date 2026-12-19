# Implementation Plan: Seguimiento de notas con semáforo de riesgo

## Overview

Se implementa primero la lógica pura (`src/lib/grades.js`) y la persistencia (`src/lib/storage.js`) con sus pruebas, y luego la interfaz en React. Stack: React + Vite + JavaScript, Vitest y `fast-check` para propiedades. Todos los textos visibles van en español.

## Tasks

- [x] 1. Configurar el proyecto
  - Crear el proyecto React + Vite en JavaScript en la raíz del repositorio (sin TypeScript)
  - Agregar Vitest y `fast-check` como dependencias de desarrollo y el script `npm test` con `vitest --run`
  - Crear las carpetas `src/components/` y `src/lib/`
  - _Requirements: 8.1_

- [x] 2. Implementar la lógica de cálculo y validación en `src/lib/grades.js`
  - [x] 2.1 Implementar `redondear2`, `notaAcumulada`, `porcentajeRestante` y `esCompleta`
    - Ignorar las evaluaciones con `nota: null`; tratar la nota 0.0 como calificada
    - Devolver acumulada 0 y restante 100 cuando no hay evaluaciones calificadas
    - _Requirements: 3.1, 3.2, 3.3, 8.1_

  - [ ]* 2.2 Escribir la prueba de propiedad para nota acumulada y porcentaje restante
    - **Property 3: Nota acumulada y porcentaje restante**
    - **Validates: Requirements 3.1, 3.2**

  - [x] 2.3 Implementar `calcularEstado`, `mensajeEstado` y `semaforo`
    - Con restante 0: `alcanzada` si acumulada ≥ meta, si no `imposible`, sin dividir por cero
    - Con restante > 0: calcular la nota necesaria redondeada a 2 decimales y clasificar como `alcanzada` (≤ 0), `imposible` (> 5.0) o `posible`
    - Devolver los mensajes "¡Meta alcanzada!" y "Ya no es posible alcanzar la meta"
    - Semáforo: verde si alcanzada o ≤ 3.0, amarillo hasta 4.0, rojo si > 4.0 o imposible
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 2.4 Escribir la prueba de propiedad para la nota necesaria
    - **Property 4: Nota necesaria**
    - **Validates: Requirements 4.1, 4.4**

  - [ ]* 2.5 Escribir la prueba de propiedad para la clasificación del estado
    - **Property 5: Clasificación del estado**
    - **Validates: Requirements 4.2, 4.3, 4.5, 4.6**

  - [ ]* 2.6 Escribir la prueba de propiedad para el semáforo
    - **Property 6: Semáforo**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

  - [x] 2.7 Implementar `promedioSemestre`
    - Usar solo materias completas, ponderar por créditos y devolver `null` si no hay ninguna
    - _Requirements: 6.1, 6.3_

  - [ ]* 2.8 Escribir la prueba de propiedad para el promedio del semestre
    - **Property 7: Promedio del semestre**
    - **Validates: Requirements 6.1, 6.3**

  - [x] 2.9 Implementar `validarMateria` y `validarEvaluacion`
    - Devolver `{ ok, valor }` o `{ ok: false, errores }` con mensajes en español
    - Convertir la nota vacía en `null` y rechazar valores no finitos
    - Rechazar cuando la suma de porcentajes (incluidas evaluaciones pendientes) supera 100
    - _Requirements: 1.3, 1.4, 1.5, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 2.10 Escribir la prueba de propiedad para la validación de materia
    - **Property 1: Validación de materia**
    - **Validates: Requirements 1.3, 1.4, 1.5**

  - [ ]* 2.11 Escribir la prueba de propiedad para la validación de evaluación
    - **Property 2: Validación de evaluación**
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.6**

  - [x] 2.12 Escribir las pruebas unitarias de ejemplos y casos borde en `src/lib/grades.test.js`
    - Cubrir materia sin evaluaciones, 100% evaluado (con meta cumplida y sin cumplir), meta imposible y meta ya alcanzada
    - Cubrir los límites del semáforo (3.0, 3.01, 4.0, 4.01) y la nota 0.0 como calificada
    - Cubrir el promedio sin materias completas y un promedio ponderado con valores conocidos
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [x] 3. Implementar la persistencia en `src/lib/storage.js`
  - [x] 3.1 Implementar `load` y `save`
    - Usar la clave `misemestre-uv:materias` y guardar `JSON.stringify` de la lista de materias
    - `load` devuelve `[]` sin datos, con JSON inválido o con estructura inválida, y nunca lanza
    - `save` captura los errores de localStorage
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 3.2 Escribir la prueba de propiedad del round trip de persistencia
    - **Property 8: Round trip de persistencia**
    - **Validates: Requirements 7.1, 7.2, 7.5**

  - [ ]* 3.3 Escribir la prueba de propiedad para datos guardados inválidos
    - **Property 9: Datos guardados inválidos**
    - **Validates: Requirements 7.4**

  - [x] 3.4 Escribir las pruebas de ejemplo en `src/lib/storage.test.js` con localStorage simulado
    - Cubrir sin datos guardados, datos guardados válidos y JSON inválido
    - _Requirements: 7.2, 7.3, 7.4_

- [x] 4. Checkpoint: lógica y persistencia
  - Ejecutar `npm test` y verificar que todas las pruebas pasen; consultar al usuario si surgen dudas.

- [x] 5. Implementar la interfaz en `src/components/` y `src/App.jsx`
  - [x] 5.1 Crear `TrafficLight` y `SemesterSummary`
    - `TrafficLight` muestra el color con etiqueta de texto y `aria-label` ("Riesgo bajo", "Riesgo medio", "Riesgo alto")
    - `SemesterSummary` muestra el promedio con 2 decimales o "Aún sin materias completas"
    - _Requirements: 5.6, 6.2, 6.3_

  - [x] 5.2 Crear `SubjectForm` para crear y editar materias
    - Nota meta con valor inicial 3.0 y errores por campo en español usando `validarMateria`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 5.3 Crear `EvaluationForm` para crear y editar evaluaciones
    - Nota opcional (vacía = pendiente) y errores por campo en español usando `validarEvaluacion`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x] 5.4 Crear `SubjectCard`
    - Mostrar nota acumulada y porcentaje restante con 2 decimales, mensaje de nota necesaria, semáforo y lista de evaluaciones
    - Botones para editar y eliminar materia y evaluaciones; la materia se elimina solo tras `window.confirm`
    - _Requirements: 1.7, 1.8, 2.8, 3.4, 4.2, 4.3, 4.4, 5.6_

  - [x] 5.5 Integrar todo en `App.jsx`
    - Estado inicial con `storage.load()` y `storage.save()` en `useEffect` en cada cambio
    - Mostrar un aviso en español si el guardado falla
    - Derivar los resultados al renderizar para que el promedio y los semáforos se actualicen con cada cambio
    - _Requirements: 1.1, 1.6, 1.7, 2.1, 2.7, 2.8, 6.4, 7.1, 7.2, 7.3_

  - [ ]* 5.6 Escribir pruebas de ejemplo de la interfaz
    - Agregar `@testing-library/react` y un entorno de DOM para Vitest
    - Cubrir crear, editar y eliminar materia (con confirmación y cancelación), agregar y eliminar evaluación, etiqueta del semáforo, mensaje "Aún sin materias completas" y recarga con datos guardados
    - _Requirements: 1.1, 1.2, 1.6, 1.7, 1.8, 2.1, 2.2, 2.7, 2.8, 3.4, 4.4, 5.6, 6.2, 6.4, 7.1, 7.2_

- [x] 6. Checkpoint final
  - Ejecutar `npm test` y verificar que todo pase; consultar al usuario si surgen dudas.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.9", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.7", "2.10", "2.11", "3.2", "3.3", "3.4"] },
    { "id": 3, "tasks": ["2.4", "2.5", "2.6", "2.8", "2.12"] },
    { "id": 4, "tasks": ["4"] },
    { "id": 5, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 6, "tasks": ["5.4"] },
    { "id": 7, "tasks": ["5.5"] },
    { "id": 8, "tasks": ["5.6"] },
    { "id": 9, "tasks": ["6"] }
  ]
}
```

## Notes

- Las tareas marcadas con `*` son opcionales. Las pruebas unitarias de casos borde (2.12) no lo son, porque el requisito 8 las exige.
- Cada prueba de propiedad usa `fast-check` con al menos 100 iteraciones y el comentario `Feature: seguimiento-notas-semaforo, Property N`.
