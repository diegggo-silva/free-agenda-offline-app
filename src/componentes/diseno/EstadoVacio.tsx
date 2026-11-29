import type { ReactNode } from 'react'

import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

type PropiedadesEstadoVacio = {
  icono: LucideIcon
  titulo: string
  descripcion: string
  accion?: ReactNode
  className?: string
}

export function EstadoVacio({
  icono: Icono,
  titulo,
  descripcion,
  accion,
  className,
}: PropiedadesEstadoVacio) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center',
        className,
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icono className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">{titulo}</p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">{descripcion}</p>
      </div>
      {accion}
    </div>
  )
}
