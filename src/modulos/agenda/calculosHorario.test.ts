import { generarOcurrenciasSemana } from './calculosHorario'
import type { ExcepcionHorario, Horario } from '@/tipos/entidades'

function horario(parcial: Partial<Horario>): Horario {
  return {
    id: parcial.id ?? 'horario',
    asignaturaId: parcial.asignaturaId ?? 'asignatura',
    periodoId: parcial.periodoId ?? 'periodo',
    diaSemana: parcial.diaSemana ?? 1,
    horaInicio: parcial.horaInicio ?? '08:00',
    horaFin: parcial.horaFin ?? '10:00',
    aula: parcial.aula,
    notas: parcial.notas,
    creadoEn: parcial.creadoEn ?? '2026-01-01T00:00:00.000Z',
    actualizadoEn: parcial.actualizadoEn ?? '2026-01-01T00:00:00.000Z',
  }
}

function excepcion(parcial: Partial<ExcepcionHorario>): ExcepcionHorario {
  return {
    id: parcial.id ?? 'excepcion',
    horarioId: parcial.horarioId ?? 'horario',
    fecha: parcial.fecha ?? '2026-03-16',
    tipo: parcial.tipo ?? 'cancelada',
    nuevaHoraInicio: parcial.nuevaHoraInicio,
    nuevaHoraFin: parcial.nuevaHoraFin,
    nuevaAula: parcial.nuevaAula,
    motivo: parcial.motivo,
    creadoEn: parcial.creadoEn ?? '2026-01-01T00:00:00.000Z',
    actualizadoEn: parcial.actualizadoEn ?? '2026-01-01T00:00:00.000Z',
  }
}

// Semana del lunes 16 de marzo de 2026.
const inicioSemana = new Date(2026, 2, 16)

describe('generación de ocurrencias semanales', () => {
  it('genera una ocurrencia por cada horario en su día', () => {
    const ocurrencias = generarOcurrenciasSemana(
      [
        horario({ id: 'lunes', diaSemana: 1, horaInicio: '08:00', horaFin: '10:00' }),
        horario({ id: 'miercoles', diaSemana: 3, horaInicio: '10:00', horaFin: '12:00' }),
      ],
      [],
      inicioSemana,
    )

    expect(ocurrencias).toHaveLength(2)
    expect(ocurrencias[0]?.fecha).toBe('2026-03-16')
    expect(ocurrencias[1]?.fecha).toBe('2026-03-18')
  })

  it('marca como cancelada la clase con excepción de cancelación', () => {
    const ocurrencias = generarOcurrenciasSemana(
      [horario({ id: 'lunes', diaSemana: 1 })],
      [excepcion({ horarioId: 'lunes', fecha: '2026-03-16', tipo: 'cancelada' })],
      inicioSemana,
    )

    expect(ocurrencias).toHaveLength(1)
    expect(ocurrencias[0]?.cancelada).toBe(true)
  })

  it('aplica la reprogramación de hora y aula', () => {
    const ocurrencias = generarOcurrenciasSemana(
      [horario({ id: 'lunes', diaSemana: 1, horaInicio: '08:00', horaFin: '10:00', aula: 'A1' })],
      [
        excepcion({
          horarioId: 'lunes',
          fecha: '2026-03-16',
          tipo: 'reprogramada',
          nuevaHoraInicio: '14:00',
          nuevaHoraFin: '16:00',
          nuevaAula: 'B2',
        }),
      ],
      inicioSemana,
    )

    expect(ocurrencias[0]?.horaInicio).toBe('14:00')
    expect(ocurrencias[0]?.horaFin).toBe('16:00')
    expect(ocurrencias[0]?.aula).toBe('B2')
    expect(ocurrencias[0]?.cancelada).toBe(false)
  })

  it('ignora excepciones de otras fechas', () => {
    const ocurrencias = generarOcurrenciasSemana(
      [horario({ id: 'lunes', diaSemana: 1 })],
      [excepcion({ horarioId: 'lunes', fecha: '2026-03-23', tipo: 'cancelada' })],
      inicioSemana,
    )

    expect(ocurrencias[0]?.cancelada).toBe(false)
  })
})
