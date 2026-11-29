import type { ReactNode } from 'react'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'

type PropiedadesProveedores = {
  children: ReactNode
}

export function Proveedores({ children }: PropiedadesProveedores) {
  return (
    <TooltipProvider>
      {children}
      <Toaster position="top-center" />
    </TooltipProvider>
  )
}
