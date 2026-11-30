import type { OcurrenciaClase } from './calculosHorario'
import type { Asignatura, Evento, TipoEvento } from '@/tipos/entidades'
import { fechaDeIso, horaDeIso } from '@/utilidades/fechas'
import { COLOR_SIN_ASIGNATURA } from '@/utilidades/colores'

export type ElementoAgenda = {
  id: string
  fecha: string
  titulo: string
  detalle?: string
  horaInicio: string
  horaFin?: string
  todoElDia: boolean
  color: string
  cancelada: boolean
  completada: boolean
  tipoEvento?: TipoEvento
  ocurrencia?: OcurrenciaClase
  evento?: Evento
  asignaturaId?: string
}

export function construirElementosDia(params: {
  fecha: string
  ocurrencias: OcurrenciaClase[]
  eventos: Evento[]
  asignaturas: Asignatura[]
}): ElementoAgenda[] {
  const { fecha, ocurrencias, eventos, asignaturas } = params
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))
  const elementos: ElementoAgenda[] = []

  for (const ocurrencia of ocurrencias) {
    if (ocurrencia.fecha !== fecha) continue

    const asignatura = asignaturasPorId.get(ocurrencia.horario.asignaturaId)

    elementos.push({
      id: `clase-${ocurrencia.horario.id}-${ocurrencia.fecha}`,
      fecha: ocurrencia.fecha,
      titulo: asignatura?.nombre ?? 'Clase',
      detalle: ocurrencia.aula ? `Aula ${ocurrencia.aula}` : undefined,
      horaInicio: ocurrencia.horaInicio,
      horaFin: ocurrencia.horaFin,
      todoElDia: false,
      color: asignatura?.color ?? COLOR_SIN_ASIGNATURA,
      cancelada: ocurrencia.cancelada,
      completada: false,
      ocurrencia,
      asignaturaId: ocurrencia.horario.asignaturaId,
    })
  }

  for (const evento of eventos) {
    if (fechaDeIso(evento.inicio) !== fecha) continue

    const asignatura = evento.asignaturaId ? asignaturasPorId.get(evento.asignaturaId) : undefined

    elementos.push({
      id: `evento-${evento.id}`,
      fecha,
      titulo: evento.titulo,
      detalle: [asignatura?.nombre, evento.ubicacion].filter(Boolean).join(' · '),
      horaInicio: evento.todoElDia ? '' : horaDeIso(evento.inicio),
      horaFin: evento.todoElDia ? undefined : evento.fin ? horaDeIso(evento.fin) : undefined,
      todoElDia: evento.todoElDia,
      color: asignatura?.color ?? COLOR_SIN_ASIGNATURA,
      cancelada: false,
      completada: evento.estado === 'completado',
      tipoEvento: evento.tipo,
      evento,
      asignaturaId: evento.asignaturaId,
    })
  }

  return elementos.sort((a, b) => {
    if (a.todoElDia !== b.todoElDia) return a.todoElDia ? -1 : 1
    return `${a.horaInicio}-${a.titulo}`.localeCompare(`${b.horaInicio}-${b.titulo}`)
  })
}

export function minutosDeHora(hora: string): number {
  const [horas, minutos] = hora.split(':').map(Number)
  return (horas ?? 0) * 60 + (minutos ?? 0)
}

export function rangoHorarioDeElementos(elementos: ElementoAgenda[]): {
  horaInicio: number
  horaFin: number
} {
  const conHora = elementos.filter((elemento) => !elemento.todoElDia)
  if (conHora.length === 0) return { horaInicio: 7, horaFin: 21 }

  let minimo = 24 * 60
  let maximo = 0

  for (const elemento of conHora) {
    minimo = Math.min(minimo, minutosDeHora(elemento.horaInicio))
    maximo = Math.max(maximo, minutosDeHora(elemento.horaFin ?? elemento.horaInicio))
  }

  return {
    horaInicio: Math.max(0, Math.min(7, Math.floor(minimo / 60))),
    horaFin: Math.min(24, Math.max(21, Math.ceil(maximo / 60))),
  }
}

export type ElementoConCarril = {
  elemento: ElementoAgenda
  carril: number
  totalCarriles: number
}

export function asignarCarriles(elementos: ElementoAgenda[]): ElementoConCarril[] {
  const ordenados = [...elementos].sort(
    (a, b) =>
      minutosDeHora(a.horaInicio) - minutosDeHora(b.horaInicio) ||
      minutosDeHora(a.horaFin ?? a.horaInicio) - minutosDeHora(b.horaFin ?? b.horaInicio),
  )
  const fines: number[] = []
  const asignados = ordenados.map((elemento) => {
    const inicio = minutosDeHora(elemento.horaInicio)
    const fin = minutosDeHora(elemento.horaFin ?? elemento.horaInicio) || inicio + 60
    let carril = fines.findIndex((finCarril) => finCarril <= inicio)

    if (carril === -1) {
      carril = fines.length
      fines.push(fin)
    } else {
      fines[carril] = fin
    }

    return { elemento, carril }
  })

  const totalCarriles = Math.max(1, fines.length)
  return asignados.map((asignado) => ({ ...asignado, totalCarriles }))
}
