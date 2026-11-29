import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioPeriodos } from '@/baseDatos/repositorios'
import { guardarConfiguracion, obtenerConfiguracion } from '@/servicios/configuracion'
import type { Periodo } from '@/tipos/entidades'
import { ahoraIso } from '@/utilidades/id'

import type { DatosPeriodo } from './esquemaPeriodo'

export async function listarPeriodos(): Promise<Periodo[]> {
  const periodos = await repositorioPeriodos.listar()
  return periodos.sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio))
}

export async function crearPeriodo(datos: DatosPeriodo): Promise<Periodo> {
  const periodo = await repositorioPeriodos.crear(datos)
  if (datos.activo) await activarPeriodo(periodo.id)
  return periodo
}

export async function actualizarPeriodo(id: string, datos: DatosPeriodo): Promise<Periodo> {
  const actualizado = await repositorioPeriodos.actualizar(id, datos)

  if (!actualizado) {
    throw new Error('El periodo no existe.')
  }

  if (datos.activo) {
    await activarPeriodo(id)
  } else {
    const configuracion = await obtenerConfiguracion()
    if (configuracion.periodoActivoId === id) {
      await guardarConfiguracion({ periodoActivoId: undefined })
    }
  }

  return actualizado
}

export async function activarPeriodo(id: string): Promise<void> {
  await baseDatos.transaction('rw', baseDatos.periodos, baseDatos.configuracion, async () => {
    const momento = ahoraIso()
    const periodos = await baseDatos.periodos.toArray()

    await Promise.all(
      periodos.map((periodo) =>
        baseDatos.periodos.update(periodo.id, {
          activo: periodo.id === id,
          actualizadoEn: momento,
        }),
      ),
    )

    await guardarConfiguracion({ periodoActivoId: id })
  })
}

export async function eliminarPeriodo(id: string): Promise<void> {
  const [asignaturas, horarios, eventos, calificaciones] = await Promise.all([
    baseDatos.asignaturas.where('periodoId').equals(id).count(),
    baseDatos.horarios.where('periodoId').equals(id).count(),
    baseDatos.eventos.where('periodoId').equals(id).count(),
    baseDatos.calificaciones.where('periodoId').equals(id).count(),
  ])

  if (asignaturas + horarios + eventos + calificaciones > 0) {
    throw new Error(
      'No puedes eliminar un periodo con datos asociados. Elimina o reasigna primero sus asignaturas, horarios, eventos y calificaciones.',
    )
  }

  await repositorioPeriodos.eliminar(id)

  const configuracion = await obtenerConfiguracion()
  if (configuracion.periodoActivoId === id) {
    await guardarConfiguracion({ periodoActivoId: undefined })
  }
}
