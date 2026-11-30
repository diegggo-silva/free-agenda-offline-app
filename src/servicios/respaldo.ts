import { z } from 'zod'

import { baseDatos } from '@/baseDatos/baseDatos'
import { descargarTexto } from '@/modulos/exportaciones/descargar'
import type {
  Asignatura,
  Calificacion,
  Configuracion,
  Evento,
  ExcepcionHorario,
  Horario,
  Periodo,
  Profesor,
} from '@/tipos/entidades'
import { ahoraIso } from '@/utilidades/id'

import { guardarConfiguracion } from './configuracion'

export const NOMBRE_APLICACION = 'super-agenda'
export const VERSION_ESQUEMA = 1

export type DatosRespaldo = {
  configuracion: Configuracion[]
  periodos: Periodo[]
  profesores: Profesor[]
  asignaturas: Asignatura[]
  horarios: Horario[]
  excepcionesHorario: ExcepcionHorario[]
  eventos: Evento[]
  calificaciones: Calificacion[]
}

export type Respaldo = {
  aplicacion: typeof NOMBRE_APLICACION
  versionEsquema: number
  exportadoEn: string
  datos: DatosRespaldo
}

const esquemaRespaldo = z.object({
  aplicacion: z.literal(NOMBRE_APLICACION),
  versionEsquema: z.number().int().positive(),
  exportadoEn: z.string(),
  datos: z.object({
    configuracion: z.array(z.record(z.string(), z.unknown())),
    periodos: z.array(z.record(z.string(), z.unknown())),
    profesores: z.array(z.record(z.string(), z.unknown())),
    asignaturas: z.array(z.record(z.string(), z.unknown())),
    horarios: z.array(z.record(z.string(), z.unknown())),
    excepcionesHorario: z.array(z.record(z.string(), z.unknown())),
    eventos: z.array(z.record(z.string(), z.unknown())),
    calificaciones: z.array(z.record(z.string(), z.unknown())),
  }),
})

export async function exportarRespaldo(): Promise<Respaldo> {
  const [
    configuracion,
    periodos,
    profesores,
    asignaturas,
    horarios,
    excepcionesHorario,
    eventos,
    calificaciones,
  ] = await Promise.all([
    baseDatos.configuracion.toArray(),
    baseDatos.periodos.toArray(),
    baseDatos.profesores.toArray(),
    baseDatos.asignaturas.toArray(),
    baseDatos.horarios.toArray(),
    baseDatos.excepcionesHorario.toArray(),
    baseDatos.eventos.toArray(),
    baseDatos.calificaciones.toArray(),
  ])

  return {
    aplicacion: NOMBRE_APLICACION,
    versionEsquema: VERSION_ESQUEMA,
    exportadoEn: ahoraIso(),
    datos: {
      configuracion,
      periodos,
      profesores,
      asignaturas,
      horarios,
      excepcionesHorario,
      eventos,
      calificaciones,
    },
  }
}

export function serializarRespaldo(respaldo: Respaldo): string {
  return JSON.stringify(respaldo, null, 2)
}

export async function descargarRespaldo(): Promise<void> {
  const respaldo = await exportarRespaldo()
  const contenido = serializarRespaldo(respaldo)
  const fecha = new Date().toISOString().slice(0, 10)

  descargarTexto(`super-agenda-respaldo-${fecha}.json`, contenido, 'application/json')

  await guardarConfiguracion({ ultimoRespaldoEn: ahoraIso() }).catch(() => undefined)
}

export async function borrarTodosLosDatos(): Promise<void> {
  await baseDatos.transaction('rw', baseDatos.tables, async () => {
    await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
  })
}

export async function importarRespaldoDesdeTexto(texto: string): Promise<Respaldo> {
  let contenido: unknown

  try {
    contenido = JSON.parse(texto)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }

  const resultado = esquemaRespaldo.safeParse(contenido)

  if (!resultado.success) {
    throw new Error('El archivo no tiene el formato de un respaldo de Super Agenda.')
  }

  if (resultado.data.versionEsquema > VERSION_ESQUEMA) {
    throw new Error(
      'El respaldo fue creado con una versión más reciente de la aplicación y no se puede importar.',
    )
  }

  const datos = resultado.data.datos as unknown as DatosRespaldo
  await reemplazarDatos(datos)

  return resultado.data as unknown as Respaldo
}

export async function importarRespaldoDesdeArchivo(archivo: File): Promise<Respaldo> {
  const texto = await archivo.text()
  return importarRespaldoDesdeTexto(texto)
}

async function reemplazarDatos(datos: DatosRespaldo): Promise<void> {
  await baseDatos.transaction(
    'rw',
    [
      baseDatos.configuracion,
      baseDatos.periodos,
      baseDatos.profesores,
      baseDatos.asignaturas,
      baseDatos.horarios,
      baseDatos.excepcionesHorario,
      baseDatos.eventos,
      baseDatos.calificaciones,
    ],
    async () => {
      await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))

      await baseDatos.configuracion.bulkAdd(datos.configuracion)
      await baseDatos.periodos.bulkAdd(datos.periodos)
      await baseDatos.profesores.bulkAdd(datos.profesores)
      await baseDatos.asignaturas.bulkAdd(datos.asignaturas)
      await baseDatos.horarios.bulkAdd(datos.horarios)
      await baseDatos.excepcionesHorario.bulkAdd(datos.excepcionesHorario)
      await baseDatos.eventos.bulkAdd(datos.eventos)
      await baseDatos.calificaciones.bulkAdd(datos.calificaciones)
    },
  )
}
