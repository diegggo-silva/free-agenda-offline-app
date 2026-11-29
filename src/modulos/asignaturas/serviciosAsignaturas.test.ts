import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioCalificaciones, repositorioPeriodos } from '@/baseDatos/repositorios'

import {
  actualizarAsignatura,
  crearAsignatura,
  eliminarAsignatura,
  listarAsignaturas,
} from './serviciosAsignaturas'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

async function crearPeriodoDePrueba() {
  return repositorioPeriodos.crear({
    nombre: 'Semestre 2026-1',
    tipo: 'semestre',
    fechaInicio: '2026-01-15',
    fechaFin: '2026-06-30',
    activo: true,
  })
}

describe('servicios de asignaturas', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('crea, lista y actualiza asignaturas', async () => {
    const periodo = await crearPeriodoDePrueba()

    const asignatura = await crearAsignatura({
      periodoId: periodo.id,
      nombre: 'Física',
      color: '#4f46e5',
      creditos: 4,
    })

    expect(asignatura.nombre).toBe('Física')

    const actualizada = await actualizarAsignatura(asignatura.id, {
      periodoId: periodo.id,
      nombre: 'Física I',
      color: '#0891b2',
      creditos: 5,
      horasEstudioSemanales: 6,
    })

    expect(actualizada.nombre).toBe('Física I')
    expect(actualizada.horasEstudioSemanales).toBe(6)

    expect(await listarAsignaturas(periodo.id)).toHaveLength(1)
  })

  it('no elimina una asignatura con calificaciones asociadas', async () => {
    const periodo = await crearPeriodoDePrueba()
    const asignatura = await crearAsignatura({
      periodoId: periodo.id,
      nombre: 'Física',
      color: '#4f46e5',
    })

    await repositorioCalificaciones.crear({
      asignaturaId: asignatura.id,
      periodoId: periodo.id,
      nombre: 'Examen 1',
      tipo: 'examen',
      notaMaxima: 100,
      pesoPorcentaje: 50,
      estado: 'calificada',
      valor: 85,
    })

    await expect(eliminarAsignatura(asignatura.id)).rejects.toThrow('calificaciones asociados')
  })

  it('elimina una asignatura sin datos asociados', async () => {
    const periodo = await crearPeriodoDePrueba()
    const asignatura = await crearAsignatura({
      periodoId: periodo.id,
      nombre: 'Física',
      color: '#4f46e5',
    })

    await eliminarAsignatura(asignatura.id)

    expect(await baseDatos.asignaturas.count()).toBe(0)
  })
})
