import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PropiedadesEncabezadoPagina = {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  className?: string
}

export function EncabezadoPagina({
  titulo,
  descripcion,
  acciones,
  className,
}: PropiedadesEncabezadoPagina) {
  return (
    <div
      className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}
    >
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
        {descripcion ? <p className="text-sm text-muted-foreground">{descripcion}</p> : null}
      </div>
      {acciones ? <div className="flex flex-wrap items-center gap-2">{acciones}</div> : null}
    </div>
  )
}
