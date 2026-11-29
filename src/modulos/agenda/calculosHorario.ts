import { addDays } from 'date-fns'

import type { DiaSemana, ExcepcionHorario, Horario } from '@/tipos/entidades'
import { fechaIso } from '@/utilidades/fechas'

export type OcurrenciaClase = {
  horario: Horario
  fecha: string
  horaInicio: string
  horaFin: string
  aula?: string
  cancelada: boolean
  excepcion?: ExcepcionHorario
}

export function generarOcurrenciasSemana(
  horarios: Horario[],
  excepciones: ExcepcionHorario[],
  inicioSemana: Date,
): OcurrenciaClase[] {
  const ocurrencias: OcurrenciaClase[] = []

  for (let indice = 0; indice < 7; indice += 1) {
    const fecha = addDays(inicioSemana, indice)
    const fechaTexto = fechaIso(fecha)
    const dia = (fecha.getDay() === 0 ? 7 : fecha.getDay()) as DiaSemana

    for (const horario of horarios) {
      if (horario.diaSemana !== dia) continue

      const excepcion = excepciones.find(
        (elemento) => elemento.horarioId === horario.id && elemento.fecha === fechaTexto,
      )

      ocurrencias.push({
        horario,
        fecha: fechaTexto,
        horaInicio: excepcion?.nuevaHoraInicio ?? horario.horaInicio,
        horaFin: excepcion?.nuevaHoraFin ?? horario.horaFin,
        aula: excepcion?.nuevaAula ?? horario.aula,
        cancelada: excepcion?.tipo === 'cancelada',
        excepcion,
      })
    }
  }

  return ocurrencias.sort((a, b) =>
    `${a.fecha}T${a.horaInicio}`.localeCompare(`${b.fecha}T${b.horaInicio}`),
  )
}
