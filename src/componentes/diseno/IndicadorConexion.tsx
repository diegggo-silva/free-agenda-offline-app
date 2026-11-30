import { useEffect, useState } from 'react'

import { WifiOff } from 'lucide-react'

export function IndicadorConexion() {
  const [enLinea, setEnLinea] = useState(() => navigator.onLine)

  useEffect(() => {
    function actualizar() {
      setEnLinea(navigator.onLine)
    }

    window.addEventListener('online', actualizar)
    window.addEventListener('offline', actualizar)
    return () => {
      window.removeEventListener('online', actualizar)
      window.removeEventListener('offline', actualizar)
    }
  }, [])

  if (enLinea) return null

  return (
    <div
      role="status"
      className="sticky top-14 z-20 flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-900 md:top-0 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
    >
      <WifiOff className="size-3.5" aria-hidden="true" />
      Sin conexión. Tus datos siguen disponibles en este dispositivo.
    </div>
  )
}
