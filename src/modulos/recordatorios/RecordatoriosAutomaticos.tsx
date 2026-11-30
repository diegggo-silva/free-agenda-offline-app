import { useEffect } from 'react'

import { fechaIso } from '@/utilidades/fechas'
import { mostrarNotificacion, obtenerEstadoPermiso } from '@/servicios/notificaciones'

import { limpiarNotificadosAntiguos, fueNotificado, marcarNotificado } from './almacenRecordatorios'
import { useRecordatorios } from './useRecordatorios'

export function RecordatoriosAutomaticos() {
  const datos = useRecordatorios()
  const activas = datos?.configuracion.notificacionesActivas ?? false
  const recordatorios = datos?.recordatorios

  useEffect(() => {
    if (!activas || !recordatorios || recordatorios.length === 0) return
    if (obtenerEstadoPermiso() !== 'concedido') return

    limpiarNotificadosAntiguos(fechaIso(new Date()))

    for (const recordatorio of recordatorios.slice(0, 3)) {
      if (fueNotificado(recordatorio)) continue

      const mostrada = mostrarNotificacion(recordatorio.titulo, {
        cuerpo: recordatorio.descripcion,
        etiqueta: recordatorio.clave,
      })

      if (mostrada) marcarNotificado(recordatorio)
    }
  }, [activas, recordatorios])

  return null
}
