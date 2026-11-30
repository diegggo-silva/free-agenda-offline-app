import { useState } from 'react'

import { addDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Asignatura, Evento, ExcepcionHorario, Horario } from '@/tipos/entidades'
import { COLOR_SIN_ASIGNATURA } from '@/utilidades/colores'
import {
  DIAS_SEMANA,
  diasDeLaSemana,
  fechaIso,
  formatearFecha,
  formatearHora,
  formatearRangoSemana,
  horaDeIso,
  inicioDeSemana,
} from '@/utilidades/fechas'
import { cn } from '@/lib/utils'

import type { OcurrenciaClase } from './calculosHorario'
import { generarOcurrenciasSemana } from './calculosHorario'
import { DialogoEvento } from './DialogoEvento'
import { DialogoExcepcion } from './DialogoExcepcion'
import { etiquetaTipoEvento } from './esquemasAgenda'

type Propiedades = {
  eventos: Evento[]
  horarios: Horario[]
  excepciones: ExcepcionHorario[]
  asignaturas: Asignatura[]
  periodoId: string
  inicioSemana: 0 | 1
  formatoHora: '12h' | '24h'
}

function etiquetaEvento(evento: Evento, formatoHora: '12h' | '24h'): string {
  if (evento.todoElDia) return 'Todo el día'
  const inicio = formatearHora(horaDeIso(evento.inicio), formatoHora)
  if (!evento.fin) return inicio
  return `${inicio} – ${formatearHora(horaDeIso(evento.fin), formatoHora)}`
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
  const [dialogoEventoAbierto, setDialogoEventoAbierto] = useState(false)
  const [eventoEditando, setEventoEditando] = useState<Evento | null>(null)
  const [fechaEvento, setFechaEvento] = useState(() => fechaIso(new Date()))
  const [ocurrenciaSeleccionada, setOcurrenciaSeleccionada] = useState<OcurrenciaClase | null>(null)

  const inicio = inicioDeSemana(fechaReferencia, inicioSemana)
  const dias = diasDeLaSemana(inicio)
  const [hoy] = useState(() => fechaIso(new Date()))
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))
  const ocurrencias = generarOcurrenciasSemana(horarios, excepciones, inicio)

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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Semana anterior"
            onClick={() => setFechaReferencia(addDays(inicio, -7))}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setFechaReferencia(new Date())}>
            Hoy
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Semana siguiente"
            onClick={() => setFechaReferencia(addDays(inicio, 7))}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
        <p className="text-sm font-medium capitalize">{formatearRangoSemana(inicio)}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-7">
        {dias.map((dia) => {
          const fechaDia = fechaIso(dia)
          const esHoy = fechaDia === hoy
          const ocurrenciasDia = ocurrencias.filter((ocurrencia) => ocurrencia.fecha === fechaDia)
          const eventosDia = eventos
            .filter((evento) => evento.inicio.startsWith(fechaDia))
            .sort((a, b) => a.inicio.localeCompare(b.inicio))
          const nombreDia =
            DIAS_SEMANA.find(
              (elemento) => elemento.valor === (dia.getDay() === 0 ? 7 : dia.getDay()),
            )?.corto ?? ''

          return (
            <Card key={fechaDia} className={cn(esHoy && 'border-primary/50')}>
              <CardContent className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{nombreDia}</p>
                    <p className={cn('text-sm font-semibold', esHoy && 'text-primary')}>
                      {formatearFecha(dia, 'd MMM')}
                    </p>
                  </div>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label={`Agregar evento el ${fechaDia}`}
                    onClick={() => abrirNuevoEvento(fechaDia)}
                  >
                    <Plus aria-hidden="true" />
                  </Button>
                </div>

                <div className="space-y-1.5">
                  {ocurrenciasDia.map((ocurrencia) => {
                    const asignatura = asignaturasPorId.get(ocurrencia.horario.asignaturaId)
                    return (
                      <button
                        key={`${ocurrencia.horario.id}-${ocurrencia.fecha}`}
                        type="button"
                        className={cn(
                          'w-full rounded-md border-l-2 bg-muted/40 px-2 py-1.5 text-left text-xs transition hover:bg-muted',
                          ocurrencia.cancelada && 'opacity-50 line-through',
                        )}
                        style={{ borderLeftColor: asignatura?.color ?? COLOR_SIN_ASIGNATURA }}
                        onClick={() => setOcurrenciaSeleccionada(ocurrencia)}
                      >
                        <p className="truncate font-medium">{asignatura?.nombre ?? 'Clase'}</p>
                        <p className="text-muted-foreground">
                          {formatearHora(ocurrencia.horaInicio, formatoHora)} –{' '}
                          {formatearHora(ocurrencia.horaFin, formatoHora)}
                          {ocurrencia.aula ? ` · ${ocurrencia.aula}` : ''}
                        </p>
                        {ocurrencia.cancelada ? (
                          <p className="text-destructive">Cancelada</p>
                        ) : null}
                      </button>
                    )
                  })}

                  {eventosDia.map((evento) => (
                    <button
                      key={evento.id}
                      type="button"
                      className="w-full rounded-md border bg-background px-2 py-1.5 text-left text-xs transition hover:bg-muted"
                      onClick={() => abrirEditarEvento(evento)}
                    >
                      <div className="flex items-center gap-1">
                        <span className="truncate font-medium">{evento.titulo}</span>
                      </div>
                      <p className="text-muted-foreground">{etiquetaEvento(evento, formatoHora)}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <Badge variant="outline" className="h-4 px-1 text-[10px]">
                          {etiquetaTipoEvento(evento.tipo)}
                        </Badge>
                        {evento.estado === 'completado' ? (
                          <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                            Completado
                          </Badge>
                        ) : null}
                      </div>
                    </button>
                  ))}

                  {ocurrenciasDia.length === 0 && eventosDia.length === 0 ? (
                    <p className="py-2 text-center text-[11px] text-muted-foreground">
                      Sin actividades
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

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
