import { baseDatos } from '@/baseDatos/baseDatos'
import {
  repositorioEventos,
  repositorioExcepcionesHorario,
  repositorioHorarios,
} from '@/baseDatos/repositorios'
import type { DiaSemana, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'
import { combinarFechaHora } from '@/utilidades/fechas'
import { limpiarCamposVacios } from '@/utilidades/objetos'

import type { DatosEvento, DatosExcepcion, DatosHorario } from './esquemasAgenda'

export async function listarEventos(periodoId?: string): Promise<Evento[]> {
  const eventos = periodoId
    ? await baseDatos.eventos.where('periodoId').equals(periodoId).toArray()
    : await repositorioEventos.listar()

  return eventos.sort((a, b) => a.inicio.localeCompare(b.inicio))
}

export async function crearEvento(periodoId: string, datos: DatosEvento): Promise<Evento> {
  return repositorioEventos.crear({
    periodoId,
    ...datosEventoAEntidad(datos),
  })
}

export async function actualizarEvento(
  id: string,
  periodoId: string,
  datos: DatosEvento,
): Promise<Evento> {
  const actualizada = await repositorioEventos.actualizar(id, {
    periodoId,
    ...datosEventoAEntidad(datos),
  })

  if (!actualizada) throw new Error('El evento no existe.')
  return actualizada
}

export async function eliminarEvento(id: string): Promise<void> {
  await repositorioEventos.eliminar(id)
}

export async function listarHorarios(periodoId?: string): Promise<Horario[]> {
  const horarios = periodoId
    ? await baseDatos.horarios.where('periodoId').equals(periodoId).toArray()
    : await repositorioHorarios.listar()

  return horarios.sort((a, b) =>
    `${a.diaSemana}-${a.horaInicio}`.localeCompare(`${b.diaSemana}-${b.horaInicio}`),
  )
}

export async function crearHorario(periodoId: string, datos: DatosHorario): Promise<Horario> {
  return repositorioHorarios.crear({
    periodoId,
    ...limpiarCamposVacios(datos),
    diaSemana: datos.diaSemana as DiaSemana,
  })
}

export async function actualizarHorario(
  id: string,
  periodoId: string,
  datos: DatosHorario,
): Promise<Horario> {
  const actualizado = await repositorioHorarios.actualizar(id, {
    periodoId,
    ...limpiarCamposVacios(datos),
    diaSemana: datos.diaSemana as DiaSemana,
  })

  if (!actualizado) throw new Error('El horario no existe.')
  return actualizado
}

export async function eliminarHorario(id: string): Promise<void> {
  const excepciones = await baseDatos.excepcionesHorario.where('horarioId').equals(id).toArray()
  await Promise.all(
    excepciones.map((excepcion) => repositorioExcepcionesHorario.eliminar(excepcion.id)),
  )
  await repositorioHorarios.eliminar(id)
}

export async function listarExcepciones(): Promise<ExcepcionHorario[]> {
  return repositorioExcepcionesHorario.listar()
}

export async function guardarExcepcion(
  horarioId: string,
  fecha: string,
  datos: DatosExcepcion,
): Promise<ExcepcionHorario> {
  const existente = await baseDatos.excepcionesHorario
    .where('horarioId')
    .equals(horarioId)
    .filter((excepcion) => excepcion.fecha === fecha)
    .first()

  const payload = limpiarCamposVacios({
    horarioId,
    fecha,
    tipo: datos.tipo,
    nuevaHoraInicio: datos.tipo === 'reprogramada' ? datos.nuevaHoraInicio : undefined,
    nuevaHoraFin: datos.tipo === 'reprogramada' ? datos.nuevaHoraFin : undefined,
    nuevaAula: datos.tipo === 'reprogramada' ? datos.nuevaAula : undefined,
    motivo: datos.motivo,
  })

  if (existente) {
    const actualizada = await repositorioExcepcionesHorario.actualizar(existente.id, payload)
    if (!actualizada) throw new Error('La excepción no existe.')
    return actualizada
  }

  return repositorioExcepcionesHorario.crear(payload)
}

export async function eliminarExcepcion(id: string): Promise<void> {
  await repositorioExcepcionesHorario.eliminar(id)
}

function datosEventoAEntidad(datos: DatosEvento) {
  const inicio = datos.todoElDia
    ? combinarFechaHora(datos.fecha, '00:00')
    : combinarFechaHora(datos.fecha, datos.horaInicio ?? '00:00')

  const fin =
    !datos.todoElDia && datos.horaFin ? combinarFechaHora(datos.fecha, datos.horaFin) : undefined

  return limpiarCamposVacios({
    titulo: datos.titulo,
    tipo: datos.tipo,
    estado: datos.estado,
    asignaturaId: datos.asignaturaId,
    inicio,
    fin,
    todoElDia: datos.todoElDia,
    ubicacion: datos.ubicacion,
    descripcion: datos.descripcion,
  })
}
