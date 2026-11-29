import { NavLink } from 'react-router-dom'

import { cn } from '@/lib/utils'
import { elementosNavegacion } from '@/navegacion/navegacion'

export function NavegacionInferior() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {elementosNavegacion.map((elemento) => (
          <li key={elemento.ruta}>
            <NavLink
              to={elemento.ruta}
              end={elemento.ruta === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 px-1 py-2 text-[11px] font-medium text-muted-foreground transition-colors',
                  isActive && 'text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <elemento.icono
                    className={cn('size-5', isActive && 'text-primary')}
                    aria-hidden="true"
                  />
                  <span>{elemento.etiqueta}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
