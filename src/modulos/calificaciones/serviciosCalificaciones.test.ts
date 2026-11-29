import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas, repositorioPeriodos } from '@/baseDatos/repositorios'

import {
  actualizarCalificacion,
  crearCalificacion,
  eliminarCalificacion,
  listarCalificaciones,
} from './serviciosCalificaciones'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

async function crearAsignaturaDePrueba() {
  const periodo = await repositorioPeriodos.crear({
    nombre: 'Semestre 2026-1',
    tipo: 'semestre',
    fechaInicio: '2026-01-15',
    fechaFin: '2026-06-30',
    activo: true,
  })

  const asignatura = await repositorioAsignaturas.crear({
    periodoId: periodo.id,
    nombre: 'Física',
    color: '#4f46e5',
  })

  return { periodo, asignatura }
}

describe('servicios de calificaciones', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('crea, lista, actualiza y elimina calificaciones', async () => {
    const { periodo, asignatura } = await crearAsignaturaDePrueba()

    const creada = await crearCalificacion(asignatura.id, periodo.id, {
      nombre: 'Examen 1',
      tipo: 'examen',
      estado: 'calificada',
      valor: 85,
      notaMaxima: 100,
      pesoPorcentaje: 40,
      fecha: '2026-03-10',
    })

    expect(await listarCalificaciones(asignatura.id)).toHaveLength(1)

    const actualizada = await actualizarCalificacion(creada.id, {
      nombre: 'Examen 1',
      tipo: 'examen',
      estado: 'calificada',
      valor: 90,
      notaMaxima: 100,
      pesoPorcentaje: 50,
    })

    expect(actualizada.valor).toBe(90)

    await eliminarCalificacion(creada.id)

    expect(await baseDatos.calificaciones.count()).toBe(0)
  })

  it('ordena las calificaciones por fecha', async () => {
    const { periodo, asignatura } = await crearAsignaturaDePrueba()

    await crearCalificacion(asignatura.id, periodo.id, {
      nombre: 'Segunda',
      tipo: 'tarea',
      estado: 'pendiente',
      notaMaxima: 100,
      pesoPorcentaje: 20,
      fecha: '2026-05-01',
    })

    await crearCalificacion(asignatura.id, periodo.id, {
      nombre: 'Primera',
      tipo: 'tarea',
      estado: 'pendiente',
      notaMaxima: 100,
      pesoPorcentaje: 20,
      fecha: '2026-02-01',
    })

    const listado = await listarCalificaciones(asignatura.id)

    expect(listado.map((calificacion) => calificacion.nombre)).toEqual(['Primera', 'Segunda'])
  })
})
