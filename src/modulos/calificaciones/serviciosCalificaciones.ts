import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioCalificaciones } from '@/baseDatos/repositorios'
import type { Calificacion } from '@/tipos/entidades'
import { limpiarCamposVacios } from '@/utilidades/objetos'

import type { DatosCalificacion } from './esquemaCalificacion'

export async function listarCalificaciones(asignaturaId: string): Promise<Calificacion[]> {
  const calificaciones = await baseDatos.calificaciones
    .where('asignaturaId')
    .equals(asignaturaId)
    .toArray()

  return calificaciones.sort((a, b) =>
    (a.fecha ?? '9999-12-31').localeCompare(b.fecha ?? '9999-12-31'),
  )
}

export async function crearCalificacion(
  asignaturaId: string,
  periodoId: string,
  datos: DatosCalificacion,
): Promise<Calificacion> {
  return repositorioCalificaciones.crear({
    ...limpiarCamposVacios(datos),
    asignaturaId,
    periodoId,
  })
}

export async function actualizarCalificacion(
  id: string,
  datos: DatosCalificacion,
): Promise<Calificacion> {
  const actualizada = await repositorioCalificaciones.actualizar(id, limpiarCamposVacios(datos))

  if (!actualizada) {
    throw new Error('La calificación no existe.')
  }

  return actualizada
}

export async function eliminarCalificacion(id: string): Promise<void> {
  await repositorioCalificaciones.eliminar(id)
}
