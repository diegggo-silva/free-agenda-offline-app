import { baseDatos } from '@/baseDatos/baseDatos'
import type { Configuracion } from '@/tipos/entidades'
import { ahoraIso } from '@/utilidades/id'

export const CONFIGURACION_PREDETERMINADA: Omit<
  Configuracion,
  'id' | 'creadoEn' | 'actualizadoEn'
> = {
  escalaPorDefecto: '0-100',
  notaMinimaAprobar: 70,
  inicioSemana: 1,
  formatoHora: '24h',
  tema: 'sistema',
  notificacionesActivas: false,
  modoExamenDias: 3,
}

export async function obtenerConfiguracion(): Promise<Configuracion> {
  const existente = await baseDatos.configuracion.get('app')
  if (existente) return existente

  const momento = ahoraIso()
  const configuracion: Configuracion = {
    id: 'app',
    ...CONFIGURACION_PREDETERMINADA,
    creadoEn: momento,
    actualizadoEn: momento,
  }

  await baseDatos.configuracion.add(configuracion)
  return configuracion
}

export async function guardarConfiguracion(
  cambios: Partial<Omit<Configuracion, 'id' | 'creadoEn' | 'actualizadoEn'>>,
): Promise<Configuracion> {
  const actual = await obtenerConfiguracion()

  const actualizada: Configuracion = {
    ...actual,
    ...cambios,
    id: 'app',
    creadoEn: actual.creadoEn,
    actualizadoEn: ahoraIso(),
  }

  await baseDatos.configuracion.put(actualizada)
  return actualizada
}
