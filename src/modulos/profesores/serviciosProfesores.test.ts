import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas, repositorioPeriodos } from '@/baseDatos/repositorios'

import {
  actualizarProfesor,
  crearProfesor,
  eliminarProfesor,
  listarProfesores,
} from './serviciosProfesores'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

describe('servicios de profesores', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('crea, lista y actualiza profesores', async () => {
    const profesor = await crearProfesor({
      nombre: 'Ana Pérez',
      correo: 'ana@universidad.edu',
    })

    expect(profesor.nombre).toBe('Ana Pérez')

    const actualizado = await actualizarProfesor(profesor.id, {
      nombre: 'Ana María Pérez',
      departamento: 'Matemáticas',
    })

    expect(actualizado.nombre).toBe('Ana María Pérez')
    expect(actualizado.departamento).toBe('Matemáticas')

    const listado = await listarProfesores()
    expect(listado).toHaveLength(1)
  })

  it('no elimina un profesor con asignaturas vinculadas', async () => {
    const profesor = await crearProfesor({ nombre: 'Carlos Gómez' })
    const periodo = await repositorioPeriodos.crear({
      nombre: 'Semestre 2026-1',
      tipo: 'semestre',
      fechaInicio: '2026-01-15',
      fechaFin: '2026-06-30',
      activo: true,
    })

    await repositorioAsignaturas.crear({
      periodoId: periodo.id,
      profesorId: profesor.id,
      nombre: 'Álgebra',
      color: '#4f46e5',
    })

    await expect(eliminarProfesor(profesor.id)).rejects.toThrow('asignaturas vinculadas')
  })

  it('elimina un profesor sin asignaturas', async () => {
    const profesor = await crearProfesor({ nombre: 'Carlos Gómez' })

    await eliminarProfesor(profesor.id)

    expect(await baseDatos.profesores.count()).toBe(0)
  })
})
