export type EstadoPermisoNotificaciones =
  'no-soportado' | 'predeterminado' | 'concedido' | 'denegado'

export function soportaNotificaciones(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function obtenerEstadoPermiso(): EstadoPermisoNotificaciones {
  if (!soportaNotificaciones()) return 'no-soportado'

  switch (Notification.permission) {
    case 'granted':
      return 'concedido'
    case 'denied':
      return 'denegado'
    default:
      return 'predeterminado'
  }
}

export async function solicitarPermisoNotificaciones(): Promise<EstadoPermisoNotificaciones> {
  if (!soportaNotificaciones()) return 'no-soportado'

  if (Notification.permission === 'granted') return 'concedido'
  if (Notification.permission === 'denied') return 'denegado'

  try {
    const permiso = await Notification.requestPermission()
    return permiso === 'granted'
      ? 'concedido'
      : permiso === 'denied'
        ? 'denegado'
        : 'predeterminado'
  } catch {
    return 'denegado'
  }
}

export function mostrarNotificacion(
  titulo: string,
  opciones?: { cuerpo?: string; etiqueta?: string },
): boolean {
  if (obtenerEstadoPermiso() !== 'concedido') return false

  try {
    new Notification(titulo, {
      body: opciones?.cuerpo,
      tag: opciones?.etiqueta,
      icon: '/icono.svg',
      badge: '/icono.svg',
    })
    return true
  } catch {
    return false
  }
}

export function etiquetaEstadoPermiso(estado: EstadoPermisoNotificaciones): string {
  switch (estado) {
    case 'concedido':
      return 'Permiso concedido'
    case 'denegado':
      return 'Permiso bloqueado por el navegador'
    case 'predeterminado':
      return 'Aún no has dado permiso'
    default:
      return 'Este navegador no soporta notificaciones'
  }
}
