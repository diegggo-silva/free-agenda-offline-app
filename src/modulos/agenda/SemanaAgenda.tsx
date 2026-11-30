import { useRef, useState } from 'react'
import type { TouchEvent } from 'react'

import { addDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Asignatura, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'
import {
  DIAS_SEMANA,
  diasDeLaSemana,
  fechaIso,
  formatearFecha,
  formatearRangoSemana,
  inicioDeSemana,
} from '@/utilidades/fechas'
import { cn } from '@/lib/utils'

import type { OcurrenciaClase } from './calculosHorario'
import { generarOcurrenciasSemana } from './calculosHorario'
import { DialogoEvento } from './DialogoEvento'
import { DialogoExcepcion } from './DialogoExcepcion'
import type { ElementoAgenda } from './elementosAgenda'
import { construirElementosDia } from './elementosAgenda'
import { VistaDiaMovil } from './VistaDiaMovil'
import { VistaSemanaEscritorio } from './VistaSemanaEscritorio'

type Propiedades = {
  eventos: Evento[]
  horarios: Horario[]
  excepciones: ExcepcionHorario[]
  asignaturas: Asignatura[]
  periodoId: string
  inicioSemana: 0 | 1
  formatoHora: '12h' | '24h'
}

export function SemanaAgenda({
  eventos,
  horarios,
  excepciones,
  asignaturas,
  periodoId,
  inicioSemana,
  formatoHora,
}: Propiedades) {
  const [fechaReferencia, setFechaReferencia] = useState(() => new Date())
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => fechaIso(new Date()))
  const [dialogoEventoAbierto, setDialogoEventoAbierto] = useState(false)
  const [eventoEditando, setEventoEditando] = useState<Evento | null>(null)
  const [fechaEvento, setFechaEvento] = useState(() => fechaIso(new Date()))
  const [ocurrenciaSeleccionada, setOcurrenciaSeleccionada] = useState<OcurrenciaClase | null>(null)
  const toqueInicial = useRef<{ x: number; y: number } | null>(null)

  const inicio = inicioDeSemana(fechaReferencia, inicioSemana)
  const dias = diasDeLaSemana(inicio)
  const [hoy] = useState(() => fechaIso(new Date()))
  const ocurrencias = generarOcurrenciasSemana(horarios, excepciones, inicio)
  const diaSeleccionado = dias.find((dia) => fechaIso(dia) === fechaSeleccionada) ?? dias[0]!
  const elementosSeleccionados = construirElementosDia({
    fecha: fechaIso(diaSeleccionado),
    ocurrencias,
    eventos,
    asignaturas,
  })

  function abrirNuevoEvento(fecha: string) {
    setEventoEditando(null)
    setFechaEvento(fecha)
    setDialogoEventoAbierto(true)
  }

  function abrirEditarEvento(evento: Evento) {
    setEventoEditando(evento)
    setFechaEvento(fechaIso(new Date(evento.inicio)))
    setDialogoEventoAbierto(true)
  }

  function abrirElemento(elemento: ElementoAgenda) {
    if (elemento.evento) {
      abrirEditarEvento(elemento.evento)
      return
    }

    if (elemento.ocurrencia) setOcurrenciaSeleccionada(elemento.ocurrencia)
  }

  function irASemana(delta: number) {
    const indice = Math.max(
      0,
      dias.findIndex((dia) => fechaIso(dia) === fechaSeleccionada),
    )
    const nuevoInicio = addDays(inicio, delta * 7)

    setFechaReferencia(nuevoInicio)
    setFechaSeleccionada(fechaIso(addDays(nuevoInicio, indice)))
  }

  function irAHoy() {
    const ahora = new Date()
    setFechaReferencia(ahora)
    setFechaSeleccionada(fechaIso(ahora))
  }

  function moverDia(delta: number) {
    const nuevaFecha = addDays(diaSeleccionado, delta)
    setFechaSeleccionada(fechaIso(nuevaFecha))
    setFechaReferencia(nuevaFecha)
  }

  function manejarInicioToque(evento: TouchEvent<HTMLDivElement>) {
    const toque = evento.touches[0]
    if (toque) toqueInicial.current = { x: toque.clientX, y: toque.clientY }
  }

  function manejarFinToque(evento: TouchEvent<HTMLDivElement>) {
    const inicioToque = toqueInicial.current
    toqueInicial.current = null
    const toque = evento.changedTouches[0]
    if (!inicioToque || !toque) return

    const desplazamientoX = toque.clientX - inicioToque.x
    const desplazamientoY = toque.clientY - inicioToque.y

    if (Math.abs(desplazamientoX) < 60) return
    if (Math.abs(desplazamientoX) < Math.abs(desplazamientoY) * 1.4) return

    moverDia(desplazamientoX < 0 ? 1 : -1)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Semana anterior"
            onClick={() => irASemana(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button size="sm" variant="outline" onClick={irAHoy}>
            Hoy
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Semana siguiente"
            onClick={() => irASemana(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
        <p className="text-sm font-medium capitalize">{formatearRangoSemana(inicio)}</p>
      </div>

      <div
        className="space-y-4 md:hidden"
        onTouchStart={manejarInicioToque}
        onTouchEnd={manejarFinToque}
      >
        <div className="grid grid-cols-7 gap-1">
          {dias.map((dia) => {
            const fechaDia = fechaIso(dia)
            const esHoy = fechaDia === hoy
            const seleccionado = fechaDia === fechaIso(diaSeleccionado)
            const tieneActividad =
              ocurrencias.some((ocurrencia) => ocurrencia.fecha === fechaDia) ||
              eventos.some((evento) => evento.inicio.startsWith(fechaDia))
            const nombreDia =
              DIAS_SEMANA.find(
                (elemento) => elemento.valor === (dia.getDay() === 0 ? 7 : dia.getDay()),
              )?.corto ?? ''

            return (
              <button
                key={fechaDia}
                type="button"
                aria-pressed={seleccionado}
                aria-label={`${nombreDia} ${formatearFecha(dia, 'd MMMM')}`}
                onClick={() => setFechaSeleccionada(fechaDia)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-xs transition',
                  seleccionado
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground',
                  esHoy && !seleccionado && 'border-primary/50',
                )}
              >
                <span
                  className={cn(
                    'text-[10px] font-medium uppercase',
                    seleccionado ? 'text-primary-foreground/80' : 'text-muted-foreground',
                  )}
                >
                  {nombreDia}
                </span>
                <span className="text-sm font-semibold">{formatearFecha(dia, 'd')}</span>
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    tieneActividad
                      ? seleccionado
                        ? 'bg-primary-foreground'
                        : 'bg-primary'
                      : 'bg-transparent',
                  )}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        <VistaDiaMovil
          fecha={fechaIso(diaSeleccionado)}
          elementos={elementosSeleccionados}
          formatoHora={formatoHora}
          onNuevoEvento={abrirNuevoEvento}
          onAbrirEvento={abrirElemento}
        />
      </div>

      <div className="hidden md:block">
        <VistaSemanaEscritorio
          dias={dias}
          ocurrencias={ocurrencias}
          eventos={eventos}
          asignaturas={asignaturas}
          formatoHora={formatoHora}
          hoy={hoy}
          onNuevoEvento={abrirNuevoEvento}
          onAbrirEvento={abrirEditarEvento}
          onAbrirExcepcion={setOcurrenciaSeleccionada}
        />
      </div>

      <Button
        type="button"
        size="icon"
        aria-label="Nuevo evento"
        className="fixed right-4 bottom-24 z-30 size-14 rounded-full shadow-lg shadow-primary/30 md:hidden"
        onClick={() => abrirNuevoEvento(fechaIso(diaSeleccionado))}
      >
        <Plus className="size-6" aria-hidden="true" />
      </Button>

      <DialogoEvento
        abierto={dialogoEventoAbierto}
        onOpenChange={setDialogoEventoAbierto}
        evento={eventoEditando}
        fechaInicial={fechaEvento}
        periodoId={periodoId}
        asignaturas={asignaturas}
      />

      <DialogoExcepcion
        abierto={ocurrenciaSeleccionada !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setOcurrenciaSeleccionada(null)
        }}
        ocurrencia={ocurrenciaSeleccionada}
      />
    </div>
  )
}
