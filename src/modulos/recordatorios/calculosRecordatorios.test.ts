import type { Asignatura, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'
import { diaSemanaIso } from '@/utilidades/fechas'

import { generarRecordatorios } from './calculosRecordatorios'

const ASIGNATURA: Asignatura = {
  id: 'asignatura-1',
  periodoId: 'periodo-1',
  nombre: 'Física',
  color: '#4f46e5',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

function crearEvento(cambios: Partial<Evento>): Evento {
  return {
    id: 'evento-1',
    periodoId: 'periodo-1',
    asignaturaId: ASIGNATURA.id,
    titulo: 'Examen parcial',
    tipo: 'examen',
    inicio: '2026-03-17T08:00',
    todoElDia: false,
    estado: 'pendiente',
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
    ...cambios,
  }
}

function crearHorario(cambios: Partial<Horario>): Horario {
  return {
    id: 'horario-1',
    periodoId: 'periodo-1',
    asignaturaId: ASIGNATURA.id,
    diaSemana: diaSemanaIso(new Date(2026, 2, 16)),
    horaInicio: '10:00',
    horaFin: '11:00',
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
    ...cambios,
  }
}

describe('cálculo de recordatorios', () => {
  const ahora = new Date(2026, 2, 16, 9, 0)

  it('incluye eventos pendientes dentro de la ventana y descarta completados o lejanos', () => {
    const recordatorios = generarRecordatorios({
      eventos: [
        crearEvento({ id: 'evento-1' }),
        crearEvento({ id: 'evento-2', estado: 'completado' }),
        crearEvento({ id: 'evento-3', inicio: '2026-04-20T08:00' }),
      ],
      horarios: [],
      excepciones: [],
      asignaturas: [ASIGNATURA],
      inicioSemana: 1,
      formatoHora: '24h',
      diasAviso: 7,
      ahora,
    })

    expect(recordatorios).toHaveLength(1)
    expect(recordatorios[0]?.titulo).toBe('Examen parcial')
    expect(recordatorios[0]?.descripcion).toContain('Examen')
    expect(recordatorios[0]?.descripcion).toContain('Física')
  })

  it('incluye solo las clases de hoy que todavía no terminan y no están canceladas', () => {
    const cancelada: ExcepcionHorario = {
      id: 'excepcion-1',
      horarioId: 'horario-cancelado',
      fecha: '2026-03-16',
      tipo: 'cancelada',
      creadoEn: '2026-01-01T00:00:00.000Z',
      actualizadoEn: '2026-01-01T00:00:00.000Z',
    }

    const recordatorios = generarRecordatorios({
      eventos: [],
      horarios: [
        crearHorario({ id: 'horario-1' }),
        crearHorario({ id: 'horario-terminado', horaInicio: '07:00', horaFin: '08:00' }),
        crearHorario({ id: 'horario-cancelado', horaInicio: '12:00', horaFin: '13:00' }),
      ],
      excepciones: [cancelada],
      asignaturas: [ASIGNATURA],
      inicioSemana: 1,
      formatoHora: '24h',
      diasAviso: 3,
      ahora,
    })

    expect(recordatorios).toHaveLength(1)
    expect(recordatorios[0]?.titulo).toBe('Clase: Física')
    expect(recordatorios[0]?.descripcion).toContain('10:00 – 11:00')
  })
})
