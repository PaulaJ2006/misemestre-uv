import { beforeEach, describe, expect, it } from 'vitest';
import { load, save } from './storage.js';

const KEY = 'misemestre-uv:materias';

function crearLocalStorageSimulado() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => {
      datos.set(k, String(v));
    },
    removeItem: (k) => {
      datos.delete(k);
    },
    clear: () => datos.clear(),
  };
}

const materias = [
  {
    id: 'm1',
    nombre: 'Cálculo I',
    creditos: 4,
    notaMeta: 3.5,
    evaluaciones: [
      { id: 'e1', nombre: 'Parcial 1', porcentaje: 30, nota: 4.0 },
      { id: 'e2', nombre: 'Parcial 2', porcentaje: 30, nota: null },
    ],
  },
];

describe('storage', () => {
  beforeEach(() => {
    globalThis.localStorage = crearLocalStorageSimulado();
  });

  it('devuelve [] cuando no hay datos guardados (Req. 7.3)', () => {
    expect(load()).toEqual([]);
  });

  it('recupera las mismas materias que se guardaron (Req. 7.2)', () => {
    save(materias);
    expect(globalThis.localStorage.getItem(KEY)).toBe(JSON.stringify(materias));
    expect(load()).toEqual(materias);
  });

  it('save devuelve true al guardar y false si localStorage falla', () => {
    expect(save(materias)).toBe(true);
    globalThis.localStorage.setItem = () => {
      throw new Error('cuota excedida');
    };
    expect(save(materias)).toBe(false);
  });

  it('devuelve [] con JSON inválido sin lanzar (Req. 7.4)', () => {
    globalThis.localStorage.setItem(KEY, '{no es json');
    expect(() => load()).not.toThrow();
    expect(load()).toEqual([]);
  });

  it('devuelve [] cuando la estructura guardada es inválida (Req. 7.4)', () => {
    globalThis.localStorage.setItem(KEY, JSON.stringify([{ id: 'x', nombre: '' }]));
    expect(load()).toEqual([]);
    globalThis.localStorage.setItem(KEY, JSON.stringify({ materias: [] }));
    expect(load()).toEqual([]);
  });
});
