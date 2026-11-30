import { addDays, addMinutes, format, parseISO } from 'date-fns'

import { etiquetaTipoEvento } from '@/modulos/agenda/esquemasAgenda'
import type { Asignatura, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'
import { fechaDeIso, fechaIso } from '@/utilidades/fechas'

export type OpcionesIcs = {
  eventos: Evento[]
  horarios: Horario[]
  excepciones: ExcepcionHorario[]
  asignaturas: Asignatura[]
  desde: string
  hasta: string
  ahora?: Date
}

function escaparTexto(valor: string): string {
  return valor
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\r\n', '\\n')
    .replaceAll('\n', '\\n')
}

function plegarLinea(linea: string): string {
  const partes = linea.match(/.{1,73}/g)
  return partes ? partes.join('\r\n ') : linea
}

function fechaHoraIcs(valor: string): string {
  return `${valor.replaceAll('-', '').replace(':', '')}00`
}

function fechaHoraDesdePartes(fecha: string, hora: string): string {
  return `${fecha.replaceAll('-', '')}T${hora.replace(':', '')}00`
}

function resumenEvento(evento: Evento): string {
  return `[${etiquetaTipoEvento(evento.tipo)}] ${evento.titulo}`
}

export function generarIcs({
  eventos,
  horarios,
  excepciones,
  asignaturas,
  desde,
  hasta,
  ahora = new Date(),
}: OpcionesIcs): string {
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))
  const sello = `${format(ahora, 'yyyyMMdd')}T${format(ahora, 'HHmmss')}Z`
  const lineas: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Super Agenda//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Super Agenda',
  ]

  const inicioRango = parseISO(desde)
  const finRango = parseISO(hasta)

  for (const evento of eventos) {
    const fechaEvento = fechaDeIso(evento.inicio)
    if (fechaEvento < desde || fechaEvento > hasta) continue

    const asignatura = evento.asignaturaId ? asignaturasPorId.get(evento.asignaturaId) : undefined
    const descripcion = [asignatura?.nombre, evento.descripcion].filter(Boolean).join(' — ')

    lineas.push('BEGIN:VEVENT')
    lineas.push(`UID:evento-${evento.id}@super-agenda`)
    lineas.push(`DTSTAMP:${sello}`)

    if (evento.todoElDia) {
      lineas.push(`DTSTART;VALUE=DATE:${fechaEvento.replaceAll('-', '')}`)
    } else {
      lineas.push(`DTSTART:${fechaHoraIcs(evento.inicio)}`)
      const fin = evento.fin
        ? fechaHoraIcs(evento.fin)
        : fechaHoraIcs(format(addMinutes(parseISO(evento.inicio), 60), "yyyy-MM-dd'T'HH:mm"))
      lineas.push(`DTEND:${fin}`)
    }

    lineas.push(`SUMMARY:${escaparTexto(resumenEvento(evento))}`)
    if (descripcion) lineas.push(`DESCRIPTION:${escaparTexto(descripcion)}`)
    if (evento.ubicacion) lineas.push(`LOCATION:${escaparTexto(evento.ubicacion)}`)
    lineas.push('STATUS:CONFIRMED')
    lineas.push('END:VEVENT')
  }

  if (inicioRango <= finRango) {
    let cursor = inicioRango

    while (cursor <= finRango) {
      const fecha = fechaIso(cursor)
      const dia = cursor.getDay() === 0 ? 7 : cursor.getDay()

      for (const horario of horarios) {
        if (horario.diaSemana !== dia) continue

        const excepcion = excepciones.find(
          (elemento) => elemento.horarioId === horario.id && elemento.fecha === fecha,
        )
        if (excepcion?.tipo === 'cancelada') continue

        const horaInicio = excepcion?.nuevaHoraInicio ?? horario.horaInicio
        const horaFin = excepcion?.nuevaHoraFin ?? horario.horaFin
        const aula = excepcion?.nuevaAula ?? horario.aula
        const asignatura = asignaturasPorId.get(horario.asignaturaId)
        const descripcion = [
          `Clase de ${asignatura?.nombre ?? 'asignatura'}`,
          aula ? `Aula: ${aula}` : undefined,
          horario.notas,
        ]
          .filter(Boolean)
          .join(' — ')

        lineas.push('BEGIN:VEVENT')
        lineas.push(`UID:clase-${horario.id}-${fecha}@super-agenda`)
        lineas.push(`DTSTAMP:${sello}`)
        lineas.push(`DTSTART:${fechaHoraDesdePartes(fecha, horaInicio)}`)
        lineas.push(`DTEND:${fechaHoraDesdePartes(fecha, horaFin)}`)
        lineas.push(`SUMMARY:${escaparTexto(asignatura?.nombre ?? 'Clase')}`)
        lineas.push(`DESCRIPTION:${escaparTexto(descripcion)}`)
        if (aula) lineas.push(`LOCATION:${escaparTexto(aula)}`)
        lineas.push('STATUS:CONFIRMED')
        lineas.push('END:VEVENT')
      }

      cursor = addDays(cursor, 1)
    }
  }

  lineas.push('END:VCALENDAR')

  return `${lineas.map(plegarLinea).join('\r\n')}\r\n`
}

export function generarNombreIcs(desde: string, hasta: string): string {
  return `super-agenda-calendario-${desde}-${hasta}.ics`
}
