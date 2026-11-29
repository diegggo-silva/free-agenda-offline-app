import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioProfesores } from '@/baseDatos/repositorios'
import type { Profesor } from '@/tipos/entidades'
import { limpiarCamposVacios } from '@/utilidades/objetos'

import type { DatosProfesor } from './esquemaProfesor'

export async function listarProfesores(): Promise<Profesor[]> {
  const profesores = await repositorioProfesores.listar()
  return profesores.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export async function crearProfesor(datos: DatosProfesor): Promise<Profesor> {
  return repositorioProfesores.crear(limpiarCamposVacios(datos))
}

export async function actualizarProfesor(id: string, datos: DatosProfesor): Promise<Profesor> {
  const actualizado = await repositorioProfesores.actualizar(id, limpiarCamposVacios(datos))

  if (!actualizado) {
    throw new Error('El profesor no existe.')
  }

  return actualizado
}

export async function eliminarProfesor(id: string): Promise<void> {
  const asignaturas = await baseDatos.asignaturas.where('profesorId').equals(id).count()

  if (asignaturas > 0) {
    throw new Error(
      'No puedes eliminar un profesor con asignaturas vinculadas. Reasigna o elimina primero sus asignaturas.',
    )
  }

  await repositorioProfesores.eliminar(id)
}
