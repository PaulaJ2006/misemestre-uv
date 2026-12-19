# Design Document

## Overview

La funcionalidad agrega a MiSemestre UV el registro de materias y evaluaciones, los cálculos de nota y el semáforo de riesgo, el promedio del semestre ponderado por créditos y la persistencia en localStorage. La interfaz está en español.

Decisiones clave:

- **Lógica pura separada de la UI.** Los cálculos y las validaciones viven en `src/lib/grades.js` y no tocan React, DOM ni localStorage. La lectura y escritura viven en `src/lib/storage.js`.
- **Resultados derivados, no guardados.** Nota acumulada, porcentaje restante, nota necesaria, semáforo y promedio se calculan al renderizar a partir de los datos base. Así nunca quedan desactualizados.
- **Estado único en `App`.** Un arreglo de materias en `useState`, inicializado desde `storage.load()` y guardado con `useEffect` en cada cambio.
- **Nota necesaria como resultado tipado.** `calcularEstado` devuelve un estado (`sin-evaluar`, `alcanzada`, `imposible`, `posible`) y el valor numérico solo cuando es posible. Esto evita `NaN` e `Infinity` cuando el porcentaje restante es 0.
- **Decisión sobre 0% restante.** Con porcentaje restante 0, la meta está alcanzada si acumulada ≥ meta y es imposible en caso contrario.
- **Comparaciones sobre el valor redondeado.** La nota necesaria se redondea a 2 decimales y las reglas del semáforo (≤ 3.0, ≤ 4.0, > 5.0) usan ese valor redondeado, como en los requisitos.
- **Pruebas.** Vitest para la lógica. Para propiedades se usa `fast-check` (mínimo 100 iteraciones por propiedad). La UI se prueba con ejemplos.

## Architecture

```mermaid
flowchart TD
  A[App.jsx<br/>estado: materias] -->|load al iniciar| S[lib/storage.js]
  A -->|save en cada cambio| S
  A --> F1[SubjectForm]
  A --> L[SubjectList / SubjectCard]
  L --> E[EvaluationList + EvaluationForm]
  L --> T[TrafficLight]
  A --> M[SemesterSummary]
  F1 -->|validarMateria| G[lib/grades.js]
  E -->|validarEvaluacion| G
  L -->|calcularEstado, semaforo| G
  M -->|promedioSemestre| G
```

Estructura de archivos:

- `src/lib/grades.js`: cálculos y validaciones puras.
- `src/lib/grades.test.js`: pruebas de ejemplos, bordes y propiedades.
- `src/lib/storage.js` y `src/lib/storage.test.js`: persistencia y su prueba.
- `src/components/`: `SubjectForm.jsx`, `SubjectCard.jsx`, `EvaluationForm.jsx`, `TrafficLight.jsx`, `SemesterSummary.jsx`.
- `src/App.jsx`: estado y composición.

## Components and Interfaces

### `src/lib/grades.js` (funciones puras)

```js
// Redondeo a 2 decimales
redondear2(n) -> number

// Evaluaciones con nota: nota !== null
notaAcumulada(evaluaciones) -> number            // sum(nota*porcentaje)/100
porcentajeRestante(evaluaciones) -> number       // 100 - sum(porcentaje de calificadas)
esCompleta(evaluaciones) -> boolean              // porcentajeRestante === 0

// Resultado del cálculo de la nota necesaria
calcularEstado(materia) -> {
  estado: 'alcanzada' | 'imposible' | 'posible',
  notaNecesaria: number | null   // solo con estado 'posible'; 2 decimales
}

mensajeEstado(resultado) -> string
// 'alcanzada' -> '¡Meta alcanzada!'
// 'imposible' -> 'Ya no es posible alcanzar la meta'
// 'posible'   -> nota necesaria con 2 decimales

semaforo(materia) -> 'verde' | 'amarillo' | 'rojo'

promedioSemestre(materias) -> number | null      // null si ninguna completa

// Validaciones: devuelven { ok: true, valor } o { ok: false, errores: { campo: 'mensaje en español' } }
validarMateria({ nombre, creditos, notaMeta }) -> resultado
validarEvaluacion({ nombre, porcentaje, nota }, otrasEvaluaciones) -> resultado
```

Reglas de `calcularEstado`:

1. `acum = notaAcumulada`, `resta = porcentajeRestante`.
2. Si `resta === 0`: `alcanzada` si `acum >= meta`, si no `imposible`.
3. Si no: `n = redondear2((meta − acum) / (resta / 100))`. Si `n <= 0`: `alcanzada`. Si `n > 5.0`: `imposible`. Si no: `posible` con `notaNecesaria = n`.

Reglas de `semaforo`: `alcanzada` o `notaNecesaria <= 3.0` → verde; `notaNecesaria <= 4.0` → amarillo; si no, o `imposible` → rojo.

`promedioSemestre`: filtra materias con `esCompleta`, devuelve `sum(acum × créditos) / sum(créditos)` o `null` si el filtro queda vacío. La UI muestra "Aún sin materias completas" con `null`.

Las evaluaciones con `nota: null` no cuentan en acumulada ni en restante, pero sí cuentan en la suma de porcentajes de `validarEvaluacion` (límite de 100).

### `src/lib/storage.js`

```js
const KEY = 'misemestre-uv:materias';
load() -> Materia[]    // [] si no hay datos, JSON inválido o estructura inválida; nunca lanza
save(materias) -> void // captura errores de localStorage (cuota o acceso denegado)
```

`load` valida la estructura de cada materia y evaluación (tipos y rangos). Una entrada con estructura inválida descarta toda la lista y devuelve `[]`.

### Componentes de UI

| Componente | Responsabilidad |
|---|---|
| `App` | Estado de materias, `load` inicial, `save` en `useEffect`, altas/ediciones/bajas |
| `SubjectForm` | Crear y editar materia (nombre, créditos, meta con valor inicial 3.0); muestra errores |
| `SubjectCard` | Datos de la materia, acumulada, restante, mensaje de nota necesaria, semáforo, evaluaciones; botones Editar y Eliminar con confirmación (`window.confirm`) |
| `EvaluationForm` | Crear y editar evaluación (nombre, porcentaje, nota opcional); muestra errores |
| `TrafficLight` | Círculo de color más etiqueta de texto: "Riesgo bajo", "Riesgo medio", "Riesgo alto" |
| `SemesterSummary` | Promedio con 2 decimales o "Aún sin materias completas" |

El color del semáforo siempre va acompañado de texto y de `aria-label`.

## Data Models

```js
Materia = {
  id: string,            // crypto.randomUUID()
  nombre: string,        // no vacío, recortado
  creditos: number,      // entero 1..6
  notaMeta: number,      // 3.0..5.0, por defecto 3.0
  evaluaciones: Evaluacion[]
}

Evaluacion = {
  id: string,
  nombre: string,        // no vacío, recortado
  porcentaje: number,    // entero 1..100
  nota: number | null    // 0.0..5.0; null = aún no presentada
}
```

Se guarda en localStorage como `JSON.stringify(Materia[])` bajo una sola clave. Un campo de nota vacío en el formulario se convierte en `null`.

## Error Handling

| Situación | Manejo |
|---|---|
| Nombre vacío, créditos, meta, porcentaje o nota fuera de rango | `validar*` devuelve errores por campo; el formulario los muestra en español y no guarda |
| Suma de porcentajes > 100 | `validarEvaluacion` rechaza con mensaje que indica el porcentaje disponible |
| Porcentaje restante 0 | `calcularEstado` evita la división y devuelve `alcanzada` o `imposible` |
| localStorage vacío, JSON inválido o estructura inválida | `load` devuelve `[]` |
| `save` falla (cuota o acceso denegado) | Se captura el error y la app sigue funcionando; la UI muestra un aviso en español |
| Cancelar eliminación | No se modifica el estado |

Los valores numéricos de los formularios se convierten con `Number` y se verifican con `Number.isFinite`; el texto vacío en nota se trata como pendiente y en los demás campos como error.

## Testing Strategy

- **Librería:** Vitest con `fast-check` para propiedades, mínimo 100 iteraciones (`numRuns: 100`). Cada propiedad lleva el comentario `Feature: seguimiento-notas-semaforo, Property N: <texto>`.
- **Ejemplos y bordes (`grades.test.js`):** sin evaluaciones; 100% evaluado cumpliendo y sin cumplir la meta; meta imposible (nota necesaria > 5.0 y porcentaje restante 0 con acumulada < meta); meta ya alcanzada; límites del semáforo (3.0, 3.01, 4.0, 4.01); promedio sin materias completas; nota 0.0 como calificada (distinta de pendiente).
- **Ejemplos de UI (React Testing Library, opcional):** crear, editar y eliminar materia, confirmación de eliminación, mensajes y etiqueta del semáforo, mensaje "Aún sin materias completas", guardado y carga con localStorage simulado.
- **Persistencia:** ejemplos con localStorage simulado (sin datos, datos guardados) más las propiedades 11 y 12.
- La pureza de `grades.js` (requisito 8.1) se verifica ejecutando sus pruebas en entorno `node` y revisando que no importe React.

## Correctness Properties

*Una propiedad es una característica que debe cumplirse en todas las ejecuciones válidas del sistema. Es un enunciado formal sobre lo que el sistema debe hacer.*

### Property 1: Validación de materia

*For any* nombre, créditos y nota meta, `validarMateria` devuelve `ok: true` si y solo si el nombre recortado no está vacío, los créditos son un entero entre 1 y 6 y la nota meta es un número entre 3.0 y 5.0; en otro caso devuelve un error para cada campo inválido.

**Validates: Requirements 1.3, 1.4, 1.5**

### Property 2: Validación de evaluación

*For any* nombre, porcentaje y nota, `validarEvaluacion` (con una lista de otras evaluaciones cuyo total no supera 100) devuelve `ok: true` si y solo si el nombre recortado no está vacío, el porcentaje es un entero entre 1 y 100, la nota es vacía o un número entre 0.0 y 5.0, y la suma de porcentajes con las otras evaluaciones no supera 100.

**Validates: Requirements 2.3, 2.4, 2.5, 2.6**

### Property 3: Nota acumulada y porcentaje restante

*For any* lista de evaluaciones válidas, `notaAcumulada` es igual a la suma de (nota × porcentaje) / 100 sobre las evaluaciones con nota, `porcentajeRestante` es igual a 100 menos la suma de sus porcentajes, las evaluaciones sin nota no influyen en ninguno de los dos y la acumulada está entre 0 y 5.

**Validates: Requirements 3.1, 3.2**

### Property 4: Nota necesaria

*For any* materia con porcentaje restante mayor que 0, cuando `calcularEstado` devuelve `posible`, `notaNecesaria` es igual a `redondear2((meta − acumulada) / (restante / 100))` y está en el rango (0, 5.0].

**Validates: Requirements 4.1, 4.4**

### Property 5: Clasificación del estado

*For any* materia, `calcularEstado` devuelve `alcanzada` si la nota necesaria calculada es ≤ 0 (o, con restante 0, si acumulada ≥ meta), `imposible` si es > 5.0 (o, con restante 0, si acumulada < meta) y `posible` en otro caso, con mensajes "¡Meta alcanzada!" y "Ya no es posible alcanzar la meta" para los dos primeros; el resultado nunca contiene `NaN` ni `Infinity`.

**Validates: Requirements 4.2, 4.3, 4.5, 4.6**

### Property 6: Semáforo

*For any* materia, `semaforo` devuelve `verde` si el estado es `alcanzada` o la nota necesaria es ≤ 3.0, `amarillo` si está entre 3.0 (exclusivo) y 4.0 (inclusive), y `rojo` si es > 4.0 o el estado es `imposible`.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

### Property 7: Promedio del semestre

*For any* lista de materias con al menos una completa, `promedioSemestre` es igual a sum(acumulada × créditos) / sum(créditos) calculado solo sobre las materias completas, está entre 0 y 5, y no cambia si se agregan materias incompletas; si ninguna es completa devuelve `null`.

**Validates: Requirements 6.1, 6.3**

### Property 8: Round trip de persistencia

*For any* lista válida de materias, `load()` después de `save(materias)` devuelve una lista profundamente igual a la original.

**Validates: Requirements 7.1, 7.2, 7.5**

### Property 9: Datos guardados inválidos

*For any* cadena guardada que no sea un JSON válido o no tenga la estructura esperada, `load()` devuelve `[]` y no lanza excepciones.

**Validates: Requirements 7.4**

## Cobertura de requisitos sin propiedad

| Criterio | Estrategia de prueba |
|---|---|
| 1.1, 1.2, 1.6, 1.7, 1.8 | Ejemplos de UI sobre `SubjectForm`, `SubjectCard` y `App` |
| 2.1, 2.2, 2.7, 2.8 | Ejemplos de UI sobre `EvaluationForm` y `SubjectCard` |
| 3.3, 4.5, 4.6, 6.3, 7.3 | Casos borde como ejemplos en `grades.test.js` y `storage.test.js` |
| 3.4, 4.4, 5.6, 6.2, 6.4 | Ejemplos de renderizado |
| 8.1 | Revisión de imports y ejecución en entorno `node` |
| 8.2 a 8.7 | Suite de `grades.test.js` con los casos borde listados |
