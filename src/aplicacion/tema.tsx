import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

import { useLiveQuery } from 'dexie-react-hooks'
import { ThemeProvider, useTheme } from 'next-themes'

import { temaParaNext } from '@/modulos/configuracion/esquemaPreferencias'
import { obtenerConfiguracion } from '@/servicios/configuracion'

export function ProveedorTema({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="super-agenda-tema"
    >
      <SincronizadorTema />
      {children}
    </ThemeProvider>
  )
}

function SincronizadorTema() {
  const { setTheme, resolvedTheme } = useTheme()
  const configuracion = useLiveQuery(() => obtenerConfiguracion(), [])
  const aplicado = useRef<string | null>(null)

  useEffect(() => {
    if (!configuracion) return
    if (aplicado.current === configuracion.actualizadoEn) return

    aplicado.current = configuracion.actualizadoEn
    setTheme(temaParaNext(configuracion.tema))
  }, [configuracion, setTheme])

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (!meta) return

    meta.setAttribute('content', resolvedTheme === 'dark' ? '#141731' : '#6d5df6')
  }, [resolvedTheme])

  return null
}
