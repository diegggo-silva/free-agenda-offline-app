import type { Asignatura, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'

import { generarIcs } from './ics'

const ASIGNATURA: Asignatura = {
  id: 'asignatura-1',
  periodoId: 'periodo-1',
  nombre: 'Física',
  color: '#4f46e5',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

const LUNES: Horario = {
  id: 'horario-lunes',
  periodoId: 'periodo-1',
  asignaturaId: ASIGNATURA.id,
  diaSemana: 1,
  horaInicio: '08:00',
  horaFin: '10:00',
  aula: 'A1',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

const MARTES: Horario = {
  ...LUNES,
  id: 'horario-martes',
  diaSemana: 2,
  horaInicio: '10:00',
  horaFin: '12:00',
  aula: 'A2',
}

const EVENTO: Evento = {
  id: 'evento-1',
  periodoId: 'periodo-1',
  asignaturaId: ASIGNATURA.id,
  titulo: 'Examen; parcial',
  tipo: 'examen',
  inicio: '2026-03-18T08:00',
  fin: '2026-03-18T10:00',
  todoElDia: false,
  descripcion: 'Unidad 1, capítulo 2',
  estado: 'pendiente',
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
}

describe('exportación ICS', () => {
  it('genera eventos y clases aplicando cancelaciones y reprogramaciones', () => {
    const excepciones: ExcepcionHorario[] = [
      {
        id: 'excepcion-1',
        horarioId: LUNES.id,
        fecha: '2026-03-16',
        tipo: 'cancelada',
        creadoEn: '2026-01-01T00:00:00.000Z',
        actualizadoEn: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'excepcion-2',
        horarioId: MARTES.id,
        fecha: '2026-03-17',
        tipo: 'reprogramada',
        nuevaHoraInicio: '14:00',
        nuevaHoraFin: '16:00',
        nuevaAula: 'B2',
        creadoEn: '2026-01-01T00:00:00.000Z',
        actualizadoEn: '2026-01-01T00:00:00.000Z',
      },
    ]

    const ics = generarIcs({
      eventos: [EVENTO],
      horarios: [LUNES, MARTES],
      excepciones,
      asignaturas: [ASIGNATURA],
      desde: '2026-03-16',
      hasta: '2026-03-20',
      ahora: new Date(2026, 2, 10, 12, 0),
    })

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('SUMMARY:[Examen] Examen\\; parcial')
    expect(ics).toContain('DESCRIPTION:Física — Unidad 1\\, capítulo 2')
    expect(ics).toContain('DTSTART:20260318T080000')
    expect(ics).toContain('DTSTART:20260317T140000')
    expect(ics).toContain('LOCATION:B2')
    expect(ics).not.toContain('DTSTART:20260316T080000')
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
  })

  it('exporta eventos de todo el día como fechas sin hora', () => {
    const ics = generarIcs({
      eventos: [{ ...EVENTO, id: 'evento-2', todoElDia: true, inicio: '2026-03-19T00:00' }],
      horarios: [],
      excepciones: [],
      asignaturas: [ASIGNATURA],
      desde: '2026-03-16',
      hasta: '2026-03-20',
      ahora: new Date(2026, 2, 10, 12, 0),
    })

    expect(ics).toContain('DTSTART;VALUE=DATE:20260319')
    expect(ics).not.toContain('DTEND:20260319T')
  })

  it('omite eventos fuera del rango del periodo', () => {
    const ics = generarIcs({
      eventos: [{ ...EVENTO, inicio: '2026-04-01T08:00', fin: undefined }],
      horarios: [],
      excepciones: [],
      asignaturas: [ASIGNATURA],
      desde: '2026-03-16',
      hasta: '2026-03-20',
      ahora: new Date(2026, 2, 10, 12, 0),
    })

    expect(ics).not.toContain('BEGIN:VEVENT')
  })
})
