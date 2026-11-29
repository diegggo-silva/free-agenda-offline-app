import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas } from '@/baseDatos/repositorios'
import { obtenerConfiguracion } from '@/servicios/configuracion'

import { activarPeriodo, crearPeriodo, eliminarPeriodo, listarPeriodos } from './serviciosPeriodos'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

function datosPeriodo(nombre: string, activo = false) {
  return {
    nombre,
    tipo: 'semestre' as const,
    fechaInicio: '2026-01-15',
    fechaFin: '2026-06-30',
    activo,
  }
}

describe('servicios de periodos', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('crea un periodo y lo marca como activo en la configuración', async () => {
    const periodo = await crearPeriodo(datosPeriodo('Semestre 2026-1', true))

    expect(periodo.activo).toBe(true)

    const configuracion = await obtenerConfiguracion()
    expect(configuracion.periodoActivoId).toBe(periodo.id)
  })

  it('solo permite un periodo activo a la vez', async () => {
    const primero = await crearPeriodo(datosPeriodo('Semestre 2026-1', true))
    const segundo = await crearPeriodo(datosPeriodo('Semestre 2026-2'))

    await activarPeriodo(segundo.id)

    const periodos = await listarPeriodos()
    expect(periodos.filter((periodo) => periodo.activo)).toHaveLength(1)
    expect(periodos.find((periodo) => periodo.id === primero.id)?.activo).toBe(false)
    expect(periodos.find((periodo) => periodo.id === segundo.id)?.activo).toBe(true)
  })

  it('no elimina un periodo que tiene asignaturas asociadas', async () => {
    const periodo = await crearPeriodo(datosPeriodo('Semestre 2026-1', true))

    await repositorioAsignaturas.crear({
      periodoId: periodo.id,
      nombre: 'Física',
      color: '#4f46e5',
    })

    await expect(eliminarPeriodo(periodo.id)).rejects.toThrow('datos asociados')
  })

  it('elimina un periodo sin datos y limpia la configuración', async () => {
    const periodo = await crearPeriodo(datosPeriodo('Semestre 2026-1', true))

    await eliminarPeriodo(periodo.id)

    expect(await baseDatos.periodos.count()).toBe(0)

    const configuracion = await obtenerConfiguracion()
    expect(configuracion.periodoActivoId).toBeUndefined()
  })
})
