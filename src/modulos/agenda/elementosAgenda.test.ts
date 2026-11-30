import type { OcurrenciaClase } from './calculosHorario'
import type { Asignatura, Evento, Horario } from '@/tipos/entidades'

import { construirElementosDia, minutosDeHora, rangoHorarioDeElementos } from './elementosAgenda'

const ASIGNATURA: Asignatura = {
  id: 'asignatura-1',
  periodoId: 'periodo-1',
  nombre: 'Física',
  color: '#6D5DF6',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

const HORARIO: Horario = {
  id: 'horario-1',
  periodoId: 'periodo-1',
  asignaturaId: ASIGNATURA.id,
  diaSemana: 1,
  horaInicio: '10:00',
  horaFin: '11:00',
  aula: 'A1',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

const OCURRENCIA: OcurrenciaClase = {
  horario: HORARIO,
  fecha: '2026-03-16',
  horaInicio: '10:00',
  horaFin: '11:00',
  aula: 'A1',
  cancelada: false,
}

function crearEvento(cambios: Partial<Evento>): Evento {
  return {
    id: 'evento-1',
    periodoId: 'periodo-1',
    asignaturaId: ASIGNATURA.id,
    titulo: 'Examen parcial',
    tipo: 'examen',
    inicio: '2026-03-16T08:00',
    fin: '2026-03-16T09:00',
    todoElDia: false,
    estado: 'pendiente',
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
    ...cambios,
  }
}

describe('elementos de la agenda', () => {
  it('ordena primero los eventos de todo el día y luego por hora', () => {
    const elementos = construirElementosDia({
      fecha: '2026-03-16',
      ocurrencias: [OCURRENCIA],
      eventos: [
        crearEvento({ id: 'evento-todo-el-dia', todoElDia: true, inicio: '2026-03-16T00:00' }),
        crearEvento({ id: 'evento-manana' }),
      ],
      asignaturas: [ASIGNATURA],
    })

    expect(elementos.map((elemento) => elemento.id)).toEqual([
      'evento-evento-todo-el-dia',
      'evento-evento-manana',
      'clase-horario-1-2026-03-16',
    ])
    expect(elementos[0]?.todoElDia).toBe(true)
  })

  it('conserva el color de la asignatura y marca clases canceladas', () => {
    const elementos = construirElementosDia({
      fecha: '2026-03-16',
      ocurrencias: [{ ...OCURRENCIA, cancelada: true }],
      eventos: [],
      asignaturas: [ASIGNATURA],
    })

    expect(elementos[0]?.color).toBe('#6D5DF6')
    expect(elementos[0]?.cancelada).toBe(true)
    expect(elementos[0]?.detalle).toBe('Aula A1')
  })

  it('calcula el rango horario para la grilla', () => {
    const elementos = construirElementosDia({
      fecha: '2026-03-16',
      ocurrencias: [OCURRENCIA],
      eventos: [
        crearEvento({
          id: 'evento-madrugada',
          inicio: '2026-03-16T05:30',
          fin: '2026-03-16T06:15',
        }),
        crearEvento({
          id: 'evento-noche',
          inicio: '2026-03-16T22:30',
          fin: '2026-03-16T23:45',
        }),
      ],
      asignaturas: [ASIGNATURA],
    })

    expect(rangoHorarioDeElementos(elementos)).toEqual({ horaInicio: 5, horaFin: 24 })
    expect(minutosDeHora('08:30')).toBe(510)
  })

  it('usa un rango por defecto cuando no hay actividades con hora', () => {
    expect(rangoHorarioDeElementos([])).toEqual({ horaInicio: 7, horaFin: 21 })
  })
})
