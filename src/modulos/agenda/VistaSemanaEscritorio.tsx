import { useEffect, useState } from 'react'

import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Asignatura, Evento, FormatoHora } from '@/tipos/entidades'
import { cn } from '@/lib/utils'
import { DIAS_SEMANA, fechaIso, formatearFecha, formatearHora } from '@/utilidades/fechas'

import type { OcurrenciaClase } from './calculosHorario'
import type { ElementoAgenda } from './elementosAgenda'
import {
  asignarCarriles,
  construirElementosDia,
  minutosDeHora,
  rangoHorarioDeElementos,
} from './elementosAgenda'

const ALTO_HORA = 64

type Propiedades = {
  dias: Date[]
  ocurrencias: OcurrenciaClase[]
  eventos: Evento[]
  asignaturas: Asignatura[]
  formatoHora: FormatoHora
  hoy: string
  onNuevoEvento: (fecha: string) => void
  onAbrirEvento: (evento: Evento) => void
  onAbrirExcepcion: (ocurrencia: OcurrenciaClase) => void
}

function EtiquetaHoras({ horas, formatoHora }: { horas: number[]; formatoHora: FormatoHora }) {
  return (
    <div className="w-16 shrink-0 border-r bg-muted/25">
      {horas.map((hora) => (
        <div
          key={hora}
          className="relative border-t first:border-t-0"
          style={{ height: ALTO_HORA }}
        >
          <span className="absolute top-1 right-2 text-[10px] font-medium text-muted-foreground">
            {formatearHora(`${String(hora).padStart(2, '0')}:00`, formatoHora)}
          </span>
        </div>
      ))}
    </div>
  )
}

function TarjetaCalendario({
  elemento,
  onAbrir,
}: {
  elemento: ElementoAgenda
  onAbrir: () => void
}) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      title={`${elemento.titulo} · ${elemento.horaInicio}`}
      className={cn(
        'absolute inset-0 z-10 overflow-hidden rounded-md border border-l-[3px] px-1.5 py-1 text-left shadow-xs transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        elemento.cancelada && 'opacity-60',
      )}
      style={{
        borderLeftColor: elemento.color,
        backgroundColor: `${elemento.color}16`,
      }}
    >
      <p className="truncate text-[9px] font-medium text-muted-foreground">
        {elemento.horaInicio}
        {elemento.horaFin ? `–${elemento.horaFin}` : ''}
      </p>
      <p
        className={cn(
          'truncate text-[11px] leading-tight font-semibold',
          elemento.cancelada && 'line-through',
        )}
      >
        {elemento.titulo}
      </p>
      {elemento.detalle ? (
        <p className="truncate text-[9px] text-muted-foreground">{elemento.detalle}</p>
      ) : null}
    </button>
  )
}

export function VistaSemanaEscritorio({
  dias,
  ocurrencias,
  eventos,
  asignaturas,
  formatoHora,
  hoy,
  onNuevoEvento,
  onAbrirEvento,
  onAbrirExcepcion,
}: Propiedades) {
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(new Date()), 60_000)
    return () => window.clearInterval(intervalo)
  }, [])

  const grupos = dias.map((dia) => {
    const fecha = fechaIso(dia)
    return {
      dia,
      fecha,
      elementos: construirElementosDia({ fecha, ocurrencias, eventos, asignaturas }),
    }
  })

  const todos = grupos.flatMap((grupo) => grupo.elementos)
  const rango = rangoHorarioDeElementos(todos)
  const horas = Array.from(
    { length: rango.horaFin - rango.horaInicio },
    (_, indice) => rango.horaInicio + indice,
  )
  const alturaTotal = horas.length * ALTO_HORA
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes()

  function abrirElemento(elemento: ElementoAgenda) {
    if (elemento.evento) {
      onAbrirEvento(elemento.evento)
      return
    }

    if (elemento.ocurrencia) onAbrirExcepcion(elemento.ocurrencia)
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex border-b bg-muted/40">
        <div className="w-16 shrink-0 border-r" />
        {grupos.map(({ dia, fecha, elementos }) => {
          const esHoy = fecha === hoy
          const todoElDia = elementos.filter((elemento) => elemento.todoElDia)
          const nombreDia =
            DIAS_SEMANA.find(
              (elemento) => elemento.valor === (dia.getDay() === 0 ? 7 : dia.getDay()),
            )?.corto ?? ''

          return (
            <div
              key={fecha}
              className={cn(
                'min-w-0 flex-1 border-l p-2 first:border-l-0',
                esHoy && 'bg-primary/5',
              )}
            >
              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0">
                  <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    {nombreDia}
                  </p>
                  <p className={cn('truncate text-sm font-semibold', esHoy && 'text-primary')}>
                    {formatearFecha(dia, 'd MMM')}
                  </p>
                </div>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Agregar evento el ${fecha}`}
                  onClick={() => onNuevoEvento(fecha)}
                >
                  <Plus aria-hidden="true" />
                </Button>
              </div>

              {todoElDia.length > 0 ? (
                <div className="mt-1 space-y-1">
                  {todoElDia.map((elemento) => (
                    <button
                      key={elemento.id}
                      type="button"
                      title={elemento.titulo}
                      onClick={() => abrirElemento(elemento)}
                      className="block w-full truncate rounded-md border border-l-2 px-1.5 py-0.5 text-left text-[10px] font-medium transition hover:brightness-95"
                      style={{
                        borderLeftColor: elemento.color,
                        backgroundColor: `${elemento.color}16`,
                      }}
                    >
                      {elemento.titulo}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="flex">
        <EtiquetaHoras horas={horas} formatoHora={formatoHora} />

        {grupos.map(({ fecha, elementos }) => {
          const esHoy = fecha === hoy
          const conHora = elementos.filter((elemento) => !elemento.todoElDia)
          const carriles = asignarCarriles(conHora)
          const topAhora = ((minutosActuales - rango.horaInicio * 60) / 60) * ALTO_HORA
          const mostrarAhora =
            esHoy &&
            minutosActuales >= rango.horaInicio * 60 &&
            minutosActuales <= rango.horaFin * 60

          return (
            <div
              key={fecha}
              className={cn(
                'relative min-w-0 flex-1 border-l first:border-l-0',
                esHoy && 'bg-primary/[0.02]',
              )}
              style={{ height: alturaTotal }}
            >
              {horas.map((hora) => (
                <div
                  key={hora}
                  className="border-t first:border-t-0"
                  style={{ height: ALTO_HORA }}
                />
              ))}

              {mostrarAhora ? (
                <div
                  className="pointer-events-none absolute inset-x-0 z-20"
                  style={{ top: topAhora }}
                >
                  <div className="relative h-px bg-primary">
                    <span className="absolute -top-1 -left-1 size-2 rounded-full bg-primary" />
                  </div>
                </div>
              ) : null}

              {carriles.map(({ elemento, carril, totalCarriles }) => {
                const inicio = minutosDeHora(elemento.horaInicio)
                const fin = minutosDeHora(elemento.horaFin ?? elemento.horaInicio) || inicio + 60
                const top = ((inicio - rango.horaInicio * 60) / 60) * ALTO_HORA
                const alto = Math.max(((fin - inicio) / 60) * ALTO_HORA, 26)
                const ancho = 100 / totalCarriles

                return (
                  <div
                    key={elemento.id}
                    className="absolute"
                    style={{
                      top,
                      height: alto,
                      left: `calc(${carril * ancho}% + 2px)`,
                      width: `calc(${ancho}% - 4px)`,
                    }}
                  >
                    <TarjetaCalendario
                      elemento={elemento}
                      onAbrir={() => abrirElemento(elemento)}
                    />
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
