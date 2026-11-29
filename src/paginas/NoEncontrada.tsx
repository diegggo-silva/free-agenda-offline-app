import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

export function NoEncontrada() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-sm font-medium text-muted-foreground">Error 404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Esta página no existe</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        La dirección que buscas no está disponible. Vuelve al tablero para continuar.
      </p>
      <Button asChild>
        <Link to="/">Volver al tablero</Link>
      </Button>
    </div>
  )
}
