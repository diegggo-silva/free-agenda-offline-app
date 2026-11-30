import type { Recordatorio } from './calculosRecordatorios'
import { claveDeAlmacen } from './calculosRecordatorios'

const PREFIJO = 'super-agenda:recordatorio:'

function obtenerAlmacen(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function fueNotificado(recordatorio: Recordatorio): boolean {
  const almacen = obtenerAlmacen()
  if (!almacen) return false

  try {
    return almacen.getItem(claveDeAlmacen(recordatorio)) !== null
  } catch {
    return false
  }
}

export function marcarNotificado(recordatorio: Recordatorio): void {
  const almacen = obtenerAlmacen()
  if (!almacen) return

  try {
    almacen.setItem(claveDeAlmacen(recordatorio), new Date().toISOString())
  } catch {
    // Sin espacio o almacenamiento bloqueado: se reintentará en la próxima apertura.
  }
}

export function limpiarNotificadosAntiguos(hoy: string): void {
  const almacen = obtenerAlmacen()
  if (!almacen) return

  try {
    const claves: string[] = []

    for (let indice = 0; indice < almacen.length; indice += 1) {
      const clave = almacen.key(indice)
      if (clave?.startsWith(PREFIJO)) claves.push(clave)
    }

    for (const clave of claves) {
      const fecha = clave.slice(PREFIJO.length, PREFIJO.length + 10)
      if (fecha < hoy) almacen.removeItem(clave)
    }
  } catch {
    // Si falla la limpieza no afecta al funcionamiento de los recordatorios.
  }
}
