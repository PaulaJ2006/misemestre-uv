# Estructura del proyecto

- `src/components/`: componentes de interfaz (UI).
- `src/lib/`: lógica pura, sin dependencias de React.
  - `grades.js`: cálculos de notas (acumulada, nota necesaria, semáforo de riesgo, promedio ponderado por créditos).
  - `storage.js`: lectura y escritura en localStorage.
- Las pruebas van junto a la lógica, como `*.test.js` (por ejemplo `src/lib/grades.test.js`).

## Reglas

- Los cálculos son funciones puras y testeables: reciben datos y devuelven resultados, sin acceder a localStorage, al DOM ni al estado de React.
