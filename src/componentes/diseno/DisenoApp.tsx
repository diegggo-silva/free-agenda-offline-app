import { CalendarDays } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

import { NavegacionInferior } from '@/componentes/diseno/NavegacionInferior'
import { AvisoInstalacion } from '@/componentes/diseno/AvisoInstalacion'
import { IndicadorConexion } from '@/componentes/diseno/IndicadorConexion'
import { cn } from '@/lib/utils'
import { CampanaRecordatorios } from '@/modulos/recordatorios/CampanaRecordatorios'
import { elementoConfiguracion, elementosNavegacion } from '@/navegacion/navegacion'

function Marca() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <CalendarDays className="size-4" aria-hidden="true" />
      </span>
      <span className="text-sm font-semibold tracking-tight">Super Agenda</span>
    </div>
  )
}

export function DisenoApp() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar md:flex">
        <div className="flex h-16 items-center border-b px-5">
          <Marca />
        </div>
        <nav aria-label="Navegación principal" className="flex-1 space-y-1 p-3">
          <ul className="space-y-1">
            {elementosNavegacion.map((elemento) => (
              <li key={elemento.ruta}>
                <NavLink
                  to={elemento.ruta}
                  end={elemento.ruta === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
                    )
                  }
                >
                  <elemento.icono className="size-4" aria-hidden="true" />
                  <span>{elemento.etiqueta}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-1">
            <NavLink
              to={elementoConfiguracion.ruta}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
                )
              }
            >
              <elementoConfiguracion.icono className="size-4" aria-hidden="true" />
              <span>{elementoConfiguracion.etiqueta}</span>
            </NavLink>
            <CampanaRecordatorios />
          </div>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:hidden">
          <Marca />
          <div className="flex items-center gap-1">
            <CampanaRecordatorios />
            <NavLink
              to={elementoConfiguracion.ruta}
              aria-label={elementoConfiguracion.etiqueta}
              className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <elementoConfiguracion.icono className="size-5" aria-hidden="true" />
            </NavLink>
          </div>
        </header>

        <IndicadorConexion />

        <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-24 md:px-8 md:pt-8 md:pb-12">
          <Outlet />
        </main>
      </div>

      <NavegacionInferior />
      <AvisoInstalacion />
    </div>
  )
}
