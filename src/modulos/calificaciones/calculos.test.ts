import type { Calificacion } from '@/tipos/entidades'

import {
  calcularEstadoAprobacion,
  calcularResumen,
  formatearNota,
  notaALetra,
  simularNotaNecesaria,
} from './calculos'

function calificacion(parcial: Partial<Calificacion>): Calificacion {
  return {
    id: parcial.id ?? 'id',
    asignaturaId: parcial.asignaturaId ?? 'asignatura',
    periodoId: parcial.periodoId ?? 'periodo',
    nombre: parcial.nombre ?? 'Evaluación',
    tipo: parcial.tipo ?? 'tarea',
    valor: parcial.valor,
    notaMaxima: parcial.notaMaxima ?? 10,
    pesoPorcentaje: parcial.pesoPorcentaje ?? 0,
    fecha: parcial.fecha,
    estado: parcial.estado ?? 'calificada',
    notas: parcial.notas,
    creadoEn: parcial.creadoEn ?? '2026-01-01T00:00:00.000Z',
    actualizadoEn: parcial.actualizadoEn ?? '2026-01-01T00:00:00.000Z',
  }
}

describe('cálculo de promedio ponderado', () => {
  it('calcula el promedio ponderado por ítem', () => {
    const resumen = calcularResumen(
      [
        calificacion({ valor: 8, notaMaxima: 10, pesoPorcentaje: 20 }),
        calificacion({ valor: 7, notaMaxima: 10, pesoPorcentaje: 80 }),
      ],
      10,
    )

    expect(resumen.promedio).toBeCloseTo(7.2)
    expect(resumen.pesoCalificado).toBe(100)
    expect(resumen.pesoTotal).toBe(100)
  })

  it('ignora las evaluaciones pendientes en el promedio pero cuenta su peso', () => {
    const resumen = calcularResumen(
      [
        calificacion({ valor: 9, notaMaxima: 10, pesoPorcentaje: 30 }),
        calificacion({ estado: 'pendiente', valor: undefined, pesoPorcentaje: 70 }),
      ],
      10,
    )

    expect(resumen.promedio).toBeCloseTo(9)
    expect(resumen.pesoCalificado).toBe(30)
    expect(resumen.pesoPendiente).toBe(70)
    expect(resumen.cantidadPendientes).toBe(1)
  })

  it('devuelve null cuando no hay evaluaciones calificadas', () => {
    const resumen = calcularResumen(
      [calificacion({ estado: 'pendiente', valor: undefined, pesoPorcentaje: 50 })],
      100,
    )

    expect(resumen.promedio).toBeNull()
  })

  it('convierte el promedio a la escala solicitada', () => {
    const resumen = calcularResumen(
      [calificacion({ valor: 80, notaMaxima: 100, pesoPorcentaje: 100 })],
      10,
    )

    expect(resumen.promedio).toBeCloseTo(8)
  })
})

describe('simulador de nota necesaria', () => {
  it('calcula la nota necesaria sin evaluaciones previas', () => {
    const resultado = simularNotaNecesaria({
      calificaciones: [],
      pesoNuevaEvaluacion: 100,
      notaObjetivo: 6,
      maximo: 10,
    })

    expect(resultado.tipo).toBe('necesita')
    if (resultado.tipo === 'necesita') {
      expect(resultado.notaNecesaria).toBeCloseTo(6)
    }
  })

  it('calcula la nota necesaria con evaluaciones previas', () => {
    const resultado = simularNotaNecesaria({
      calificaciones: [calificacion({ valor: 8, notaMaxima: 10, pesoPorcentaje: 80 })],
      pesoNuevaEvaluacion: 20,
      notaObjetivo: 7,
      maximo: 10,
    })

    expect(resultado.tipo).toBe('necesita')
    if (resultado.tipo === 'necesita') {
      expect(resultado.notaNecesaria).toBeCloseTo(3)
    }
  })

  it('detecta cuando la meta es imposible', () => {
    const resultado = simularNotaNecesaria({
      calificaciones: [calificacion({ valor: 0, notaMaxima: 10, pesoPorcentaje: 80 })],
      pesoNuevaEvaluacion: 20,
      notaObjetivo: 9,
      maximo: 10,
    })

    expect(resultado.tipo).toBe('imposible')
    if (resultado.tipo === 'imposible') {
      expect(resultado.notaMaximaPosible).toBeCloseTo(2)
    }
  })

  it('detecta cuando la meta ya está lograda', () => {
    const resultado = simularNotaNecesaria({
      calificaciones: [calificacion({ valor: 9.5, notaMaxima: 10, pesoPorcentaje: 100 })],
      pesoNuevaEvaluacion: 10,
      notaObjetivo: 8,
      maximo: 10,
    })

    expect(resultado.tipo).toBe('ya_logrado')
  })

  it('rechaza pesos inválidos', () => {
    const resultado = simularNotaNecesaria({
      calificaciones: [],
      pesoNuevaEvaluacion: 0,
      notaObjetivo: 7,
      maximo: 10,
    })

    expect(resultado.tipo).toBe('invalido')
  })
})

describe('presentación de notas', () => {
  it('convierte porcentajes a letras', () => {
    expect(notaALetra(95)).toBe('A')
    expect(notaALetra(85)).toBe('B')
    expect(notaALetra(75)).toBe('C')
    expect(notaALetra(65)).toBe('D')
    expect(notaALetra(50)).toBe('F')
  })

  it('formatea notas según la escala', () => {
    expect(formatearNota(7.2, '0-10')).toBe('7.2')
    expect(formatearNota(7, '0-10')).toBe('7')
    expect(formatearNota(85, 'letras')).toBe('B')
  })

  it('clasifica el estado de aprobación', () => {
    expect(calcularEstadoAprobacion(null, 70)).toBe('sin_datos')
    expect(calcularEstadoAprobacion(75, 70)).toBe('aprobando')
    expect(calcularEstadoAprobacion(65, 70)).toBe('en_riesgo')
    expect(calcularEstadoAprobacion(50, 70)).toBe('reprobando')
  })
})
