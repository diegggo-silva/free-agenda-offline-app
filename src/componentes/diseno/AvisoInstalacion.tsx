import { useEffect, useState } from 'react'

import { Download, X } from 'lucide-react'

import { Button } from '@/components/ui/button'

type EventoInstalacion = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const CLAVE_DESCARTADO = 'super-agenda:instalacion-descartada'

function esModoAplicacion(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
}

export function AvisoInstalacion() {
  const [evento, setEvento] = useState<EventoInstalacion | null>(null)

  useEffect(() => {
    if (localStorage.getItem(CLAVE_DESCARTADO) === '1') return
    if (esModoAplicacion()) return

    function manejarInstalacion(nativo: Event) {
      nativo.preventDefault()
      setEvento(nativo as EventoInstalacion)
    }

    window.addEventListener('beforeinstallprompt', manejarInstalacion)
    return () => window.removeEventListener('beforeinstallprompt', manejarInstalacion)
  }, [])

  if (!evento) return null

  function descartar() {
    localStorage.setItem(CLAVE_DESCARTADO, '1')
    setEvento(null)
  }

  async function instalar() {
    if (!evento) return
    await evento.prompt()
    const eleccion = await evento.userChoice
    if (eleccion.outcome === 'accepted') {
      setEvento(null)
      return
    }
    descartar()
  }

  return (
    <aside
      aria-label="Instalar aplicación"
      className="fixed inset-x-4 bottom-20 z-40 rounded-xl border bg-card p-3 shadow-lg md:inset-x-auto md:right-6 md:bottom-6 md:w-80"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Download className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold">Instala Super Agenda</p>
          <p className="text-xs text-muted-foreground">
            Ábrela como app y úsala sin conexión, incluso desde tu pantalla de inicio.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <Button size="sm" onClick={instalar}>
              Instalar
            </Button>
            <Button size="sm" variant="ghost" onClick={descartar}>
              Ahora no
            </Button>
          </div>
        </div>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="Cerrar aviso de instalación"
          onClick={descartar}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </aside>
  )
}
