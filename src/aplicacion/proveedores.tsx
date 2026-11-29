import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { obtenerConfiguracion } from '@/servicios/configuracion'

type PropiedadesProveedores = {
  children: ReactNode
}

export function Proveedores({ children }: PropiedadesProveedores) {
  useEffect(() => {
    void obtenerConfiguracion()

    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      void navigator.storage.persist().catch(() => undefined)
    }
  }, [])

  return (
    <TooltipProvider>
      {children}
      <Toaster position="top-center" />
    </TooltipProvider>
  )
}
