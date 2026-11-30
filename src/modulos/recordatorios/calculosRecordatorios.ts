import { addDays, format } from 'date-fns'

import { etiquetaTipoEvento } from '@/modulos/agenda/esquemasAgenda'
import { generarOcurrenciasSemana } from '@/modulos/agenda/calculosHorario'
import type { Asignatura, Evento, ExcepcionHorario, FormatoHora, Horario } from '@/tipos/entidades'
import { fechaIso, formatearFecha, formatearHora, inicioDeSemana } from '@/utilidades/fechas'

export type Recordatorio = {
  clave: string
  tipo: 'evento' | 'clase'
  titulo: string
  descripcion: string
  fecha: string
  hora: string
  asignaturaId?: string
}

type ParametrosRecordatorios = {
  eventos: Evento[]
  horarios: Horario[]
  excepciones: ExcepcionHorario[]
  asignaturas: Asignatura[]
  inicioSemana: 0 | 1
  formatoHora: FormatoHora
  diasAviso: number
  ahora?: Date
}

export function generarRecordatorios({
  eventos,
  horarios,
  excepciones,
  asignaturas,
  inicioSemana,
  formatoHora,
  diasAviso,
  ahora = new Date(),
}: ParametrosRecordatorios): Recordatorio[] {
  const hoy = fechaIso(ahora)
  const horaActual = format(ahora, 'HH:mm')
  const limite = `${fechaIso(addDays(ahora, Math.max(1, diasAviso)))}T23:59`
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))
  const recordatorios: Recordatorio[] = []

  for (const evento of eventos) {
    if (evento.estado !== 'pendiente') continue
    if (evento.inicio < `${hoy}T00:00` || evento.inicio > limite) continue

    const fecha = evento.inicio.split('T')[0] ?? hoy
    const hora = evento.todoElDia ? '' : (evento.inicio.split('T')[1]?.slice(0, 5) ?? '')
    const asignatura = evento.asignaturaId ? asignaturasPorId.get(evento.asignaturaId) : undefined

    recordatorios.push({
      clave: `evento:${evento.id}`,
      tipo: 'evento',
      titulo: evento.titulo,
      descripcion: [
        etiquetaTipoEvento(evento.tipo),
        formatearFecha(fecha, 'd MMM'),
        hora ? formatearHora(hora, formatoHora) : 'Todo el día',
        asignatura?.nombre,
      ]
        .filter(Boolean)
        .join(' · '),
      fecha,
      hora,
      asignaturaId: evento.asignaturaId,
    })
  }

  const ocurrenciasHoy = generarOcurrenciasSemana(
    horarios,
    excepciones,
    inicioDeSemana(ahora, inicioSemana),
  ).filter(
    (ocurrencia) =>
      ocurrencia.fecha === hoy && !ocurrencia.cancelada && ocurrencia.horaFin > horaActual,
  )

  for (const ocurrencia of ocurrenciasHoy) {
    const asignatura = asignaturasPorId.get(ocurrencia.horario.asignaturaId)

    recordatorios.push({
      clave: `clase:${ocurrencia.horario.id}:${ocurrencia.fecha}`,
      tipo: 'clase',
      titulo: asignatura ? `Clase: ${asignatura.nombre}` : 'Clase de hoy',
      descripcion: [
        `${formatearHora(ocurrencia.horaInicio, formatoHora)} – ${formatearHora(ocurrencia.horaFin, formatoHora)}`,
        ocurrencia.aula,
      ]
        .filter(Boolean)
        .join(' · '),
      fecha: ocurrencia.fecha,
      hora: ocurrencia.horaInicio,
      asignaturaId: ocurrencia.horario.asignaturaId,
    })
  }

  return recordatorios.sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`))
}

export function claveDeAlmacen(recordatorio: Recordatorio): string {
  return `super-agenda:recordatorio:${recordatorio.fecha}:${recordatorio.clave}`
}
