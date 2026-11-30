import type { Asignatura, Calificacion } from '@/tipos/entidades'

import { generarCsvCalificaciones } from './csv'

const ASIGNATURA: Asignatura = {
  id: 'asignatura-1',
  periodoId: 'periodo-1',
  nombre: 'Física',
  color: '#4f46e5',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

function crearCalificacion(cambios: Partial<Calificacion>): Calificacion {
  return {
    id: 'calificacion-1',
    periodoId: 'periodo-1',
    asignaturaId: ASIGNATURA.id,
    nombre: 'Parcial 1',
    tipo: 'examen',
    valor: 8.5,
    notaMaxima: 10,
    pesoPorcentaje: 30,
    estado: 'calificada',
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
    ...cambios,
  }
}

describe('exportación CSV de calificaciones', () => {
  it('incluye encabezado, coma decimal y aporte ponderado', () => {
    const csv = generarCsvCalificaciones({
      asignaturas: [ASIGNATURA],
      calificaciones: [crearCalificacion({})],
    })

    expect(csv.startsWith('\uFEFFAsignatura;Evaluación;Tipo;Fecha;Nota;')).toBe(true)
    expect(csv).toContain('Física;Parcial 1;Examen;;8,5;10;30;Calificada;25,5')
    expect(csv.endsWith('\r\n')).toBe(true)
  })

  it('deja vacía la nota pendiente y escapa campos con punto y coma', () => {
    const csv = generarCsvCalificaciones({
      asignaturas: [ASIGNATURA],
      calificaciones: [
        crearCalificacion({
          id: 'calificacion-2',
          nombre: 'Tarea; especial',
          tipo: 'tarea',
          valor: undefined,
          estado: 'pendiente',
        }),
      ],
    })

    expect(csv).toContain('Física;"Tarea; especial";Tarea;;;10;30;Pendiente;')
  })

  it('ordena por asignatura y nombre y usa "Sin asignatura" cuando falta', () => {
    const csv = generarCsvCalificaciones({
      asignaturas: [],
      calificaciones: [crearCalificacion({})],
    })

    expect(csv).toContain('Sin asignatura;Parcial 1;Examen;;8,5;10;30;Calificada;25,5')
  })
})
