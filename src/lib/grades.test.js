import { describe, it, expect } from 'vitest';
import {
  notaAcumulada,
  porcentajeRestante,
  esCompleta,
  calcularEstado,
  mensajeEstado,
  semaforo,
  promedioSemestre,
} from './grades.js';

const ev = (porcentaje, nota) => ({ id: `${porcentaje}-${nota}`, nombre: 'E', porcentaje, nota });
const materia = (evaluaciones, notaMeta = 3.0, creditos = 3) => ({
  id: 'm',
  nombre: 'Materia',
  creditos,
  notaMeta,
  evaluaciones,
});

describe('materia sin evaluaciones (Req. 8.2)', () => {
  it('acumulada 0, restante 100 y no completa', () => {
    expect(notaAcumulada([])).toBe(0);
    expect(porcentajeRestante([])).toBe(100);
    expect(esCompleta([])).toBe(false);
  });

  it('necesita la nota meta en el 100% restante', () => {
    const r = calcularEstado(materia([], 3.5));
    expect(r).toEqual({ estado: 'posible', notaNecesaria: 3.5 });
  });
});

describe('100% evaluado (Req. 8.3)', () => {
  it('meta cumplida: alcanzada y verde', () => {
    const m = materia([ev(50, 4.0), ev(50, 3.0)], 3.5);
    expect(calcularEstado(m)).toEqual({ estado: 'alcanzada', notaNecesaria: null });
    expect(semaforo(m)).toBe('verde');
  });

  it('meta no cumplida: imposible y rojo, sin NaN ni Infinity', () => {
    const m = materia([ev(50, 2.0), ev(50, 2.5)], 3.0);
    const r = calcularEstado(m);
    expect(r).toEqual({ estado: 'imposible', notaNecesaria: null });
    expect(semaforo(m)).toBe('rojo');
    expect(mensajeEstado(r)).toBe('Ya no es posible alcanzar la meta');
  });

  it('acumulada igual a la meta con error de punto flotante cuenta como alcanzada', () => {
    // 3.0 en 30%, 30% y 40%: la suma en coma flotante puede quedar apenas bajo 3.0
    const m = materia([ev(30, 3.0), ev(30, 3.0), ev(40, 3.0)], 3.0);
    expect(calcularEstado(m).estado).toBe('alcanzada');
    const m2 = materia([ev(10, 3.0), ev(20, 3.0), ev(70, 3.0)], 3.0);
    expect(calcularEstado(m2).estado).toBe('alcanzada');
  });

  it('regresión: 99% y 1% con nota 4.4 y meta 4.4 es alcanzada (acumulada 4.3999999999999995)', () => {
    const m = materia([ev(99, 4.4), ev(1, 4.4)], 4.4);
    expect(notaAcumulada(m.evaluaciones)).toBeLessThan(4.4);
    expect(calcularEstado(m).estado).toBe('alcanzada');
    expect(semaforo(m)).toBe('verde');
  });
});

describe('meta imposible y meta ya alcanzada (Req. 8.4)', () => {
  it('imposible cuando la nota necesaria supera 5.0', () => {
    const m = materia([ev(80, 1.0)], 3.0); // necesita (3-0.8)/0.2 = 11
    const r = calcularEstado(m);
    expect(r.estado).toBe('imposible');
    expect(semaforo(m)).toBe('rojo');
  });

  it('posible con nota necesaria exactamente 5.0', () => {
    const m = materia([ev(50, 1.0)], 3.0); // (3-0.5)/0.5 = 5
    expect(calcularEstado(m)).toEqual({ estado: 'posible', notaNecesaria: 5 });
    expect(semaforo(m)).toBe('rojo');
  });

  it('alcanzada cuando la acumulada ya supera la meta con porcentaje restante', () => {
    const m = materia([ev(80, 5.0)], 3.0); // acumulada 4.0 >= 3.0
    const r = calcularEstado(m);
    expect(r).toEqual({ estado: 'alcanzada', notaNecesaria: null });
    expect(mensajeEstado(r)).toBe('¡Meta alcanzada!');
    expect(semaforo(m)).toBe('verde');
  });
});

describe('límites del semáforo (Req. 8.5)', () => {
  // Con una evaluación de 50% y nota 0.0 (restante 50%), necesaria = meta / 0.5 - 0 => usamos
  // porcentaje 100 pendiente y meta variable para controlar la nota necesaria.
  it('3.0 es verde', () => {
    expect(semaforo(materia([], 3.0))).toBe('verde');
  });

  it('3.01 es amarillo', () => {
    expect(semaforo(materia([], 3.01))).toBe('amarillo');
  });

  it('4.0 es amarillo', () => {
    expect(semaforo(materia([], 4.0))).toBe('amarillo');
  });

  it('4.01 es rojo', () => {
    expect(semaforo(materia([], 4.01))).toBe('rojo');
  });
});

describe('nota 0.0 como calificada (Req. 8.6)', () => {
  it('cuenta en el porcentaje restante y en la acumulada', () => {
    const evals = [ev(40, 0.0), ev(30, null)];
    expect(porcentajeRestante(evals)).toBe(60);
    expect(notaAcumulada(evals)).toBe(0);
  });

  it('se distingue de una evaluación pendiente', () => {
    expect(porcentajeRestante([ev(50, 0.0)])).toBe(50);
    expect(porcentajeRestante([ev(50, null)])).toBe(100);
    expect(esCompleta([ev(100, 0.0)])).toBe(true);
    expect(esCompleta([ev(100, null)])).toBe(false);
  });
});

describe('promedio del semestre (Req. 8.7)', () => {
  it('devuelve null sin materias completas', () => {
    expect(promedioSemestre([])).toBeNull();
    expect(promedioSemestre([materia([ev(50, 4.0)])])).toBeNull();
  });

  it('pondera por créditos con valores conocidos', () => {
    const a = materia([ev(100, 4.0)], 3.0, 4); // 4.0 x 4 = 16
    const b = materia([ev(50, 3.0), ev(50, 2.0)], 3.0, 2); // 2.5 x 2 = 5
    expect(promedioSemestre([a, b])).toBeCloseTo(21 / 6, 10); // 3.5
  });

  it('ignora las materias incompletas', () => {
    const completa = materia([ev(100, 4.0)], 3.0, 3);
    const incompleta = materia([ev(50, 1.0)], 3.0, 6);
    expect(promedioSemestre([completa, incompleta])).toBeCloseTo(4.0, 10);
  });
});
