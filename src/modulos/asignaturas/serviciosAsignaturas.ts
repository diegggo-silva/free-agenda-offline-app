import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas } from '@/baseDatos/repositorios'
import type { Asignatura } from '@/tipos/entidades'
import { limpiarCamposVacios } from '@/utilidades/objetos'

import type { DatosAsignatura } from './esquemaAsignatura'

export async function listarAsignaturas(periodoId?: string): Promise<Asignatura[]> {
  const asignaturas = periodoId
    ? await baseDatos.asignaturas.where('periodoId').equals(periodoId).toArray()
    : await repositorioAsignaturas.listar()

  return asignaturas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export async function crearAsignatura(datos: DatosAsignatura): Promise<Asignatura> {
  return repositorioAsignaturas.crear(limpiarCamposVacios(datos))
}

export async function actualizarAsignatura(
  id: string,
  datos: DatosAsignatura,
): Promise<Asignatura> {
  const actualizada = await repositorioAsignaturas.actualizar(id, limpiarCamposVacios(datos))

  if (!actualizada) {
    throw new Error('La asignatura no existe.')
  }

  return actualizada
}

export async function eliminarAsignatura(id: string): Promise<void> {
  const [horarios, eventos, calificaciones] = await Promise.all([
    baseDatos.horarios.where('asignaturaId').equals(id).count(),
    baseDatos.eventos.where('asignaturaId').equals(id).count(),
    baseDatos.calificaciones.where('asignaturaId').equals(id).count(),
  ])

  if (horarios + eventos + calificaciones > 0) {
    throw new Error(
      'No puedes eliminar una asignatura con horarios, eventos o calificaciones asociados. Elimina primero esos registros.',
    )
  }

  await repositorioAsignaturas.eliminar(id)
}
