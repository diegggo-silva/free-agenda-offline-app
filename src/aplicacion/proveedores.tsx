import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { ProveedorTema } from '@/aplicacion/tema'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { RecordatoriosAutomaticos } from '@/modulos/recordatorios/RecordatoriosAutomaticos'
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
    <ProveedorTema>
      <TooltipProvider>
        <RecordatoriosAutomaticos />
        {children}
        <Toaster position="top-center" />
      </TooltipProvider>
    </ProveedorTema>
  )
}
