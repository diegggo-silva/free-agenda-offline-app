import {
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  MapPin,
  XCircle,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TipoEvento } from '@/tipos/entidades'
import { cn } from '@/lib/utils'
import { formatearFecha, formatearHora } from '@/utilidades/fechas'

import type { ElementoAgenda } from './elementosAgenda'
import { etiquetaTipoEvento } from './esquemasAgenda'

const ICONOS_EVENTO: Record<TipoEvento, LucideIcon> = {
  examen: GraduationCap,
  tarea: ClipboardList,
  clase_extra: BookOpen,
  evento: CalendarDays,
}

type Propiedades = {
  fecha: string
  elementos: ElementoAgenda[]
  formatoHora: '12h' | '24h'
  onNuevoEvento: (fecha: string) => void
  onAbrirEvento: (elemento: ElementoAgenda) => void
}

function IconoElemento({ elemento }: { elemento: ElementoAgenda }) {
  if (elemento.tipoEvento) {
    const Icono = ICONOS_EVENTO[elemento.tipoEvento]
    return <Icono className="size-3.5" aria-hidden="true" />
  }

  return <BookOpen className="size-3.5" aria-hidden="true" />
}

function TarjetaElemento({ elemento, onAbrir }: { elemento: ElementoAgenda; onAbrir: () => void }) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={cn(
        'group w-full overflow-hidden rounded-xl border border-l-4 bg-card p-3 text-left shadow-xs transition active:scale-[0.99]',
        elemento.cancelada && 'opacity-60',
      )}
      style={{
        borderLeftColor: elemento.color,
        backgroundColor: `${elemento.color}0f`,
      }}
    >
      <div className="flex items-start gap-2.5">
        <span
          className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: `${elemento.color}1f`, color: elemento.color }}
        >
          <IconoElemento elemento={elemento} />
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn('truncate text-sm font-semibold', elemento.cancelada && 'line-through')}
            >
              {elemento.titulo}
            </p>
            {elemento.completada ? (
              <CheckCircle2
                className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-label="Completado"
              />
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {elemento.todoElDia ? <span>Todo el día</span> : null}
            {elemento.detalle ? (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="size-3" aria-hidden="true" />
                {elemento.detalle}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {elemento.tipoEvento ? (
              <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                {etiquetaTipoEvento(elemento.tipoEvento)}
              </Badge>
            ) : null}
            {elemento.cancelada ? (
              <Badge variant="destructive" className="h-4 gap-1 px-1.5 text-[10px]">
                <XCircle className="size-2.5" aria-hidden="true" />
                Cancelada
              </Badge>
            ) : null}
          </div>
        </div>
      </div>
    </button>
  )
}

export function VistaDiaMovil({
  fecha,
  elementos,
  formatoHora,
  onNuevoEvento,
  onAbrirEvento,
}: Propiedades) {
  const todoElDia = elementos.filter((elemento) => elemento.todoElDia)
  const conHora = elementos.filter((elemento) => !elemento.todoElDia)

  return (
    <section className="space-y-4" aria-label="Agenda del día">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Agenda del día
          </p>
          <h2 className="text-lg font-semibold capitalize">
            {formatearFecha(fecha, "EEEE d 'de' MMMM")}
          </h2>
        </div>
        <Badge variant="secondary">
          {elementos.length} {elementos.length === 1 ? 'actividad' : 'actividades'}
        </Badge>
      </div>

      {todoElDia.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Todo el día</p>
          {todoElDia.map((elemento) => (
            <TarjetaElemento
              key={elemento.id}
              elemento={elemento}
              onAbrir={() => onAbrirEvento(elemento)}
            />
          ))}
        </div>
      ) : null}

      {conHora.length > 0 ? (
        <div className="space-y-2">
          {conHora.map((elemento) => (
            <div key={elemento.id} className="grid grid-cols-[4rem_1fr] items-start gap-3">
              <div className="pt-2 text-right">
                <p className="text-xs font-semibold">
                  {formatearHora(elemento.horaInicio, formatoHora)}
                </p>
                {elemento.horaFin ? (
                  <p className="text-[10px] text-muted-foreground">
                    {formatearHora(elemento.horaFin, formatoHora)}
                  </p>
                ) : null}
              </div>
              <TarjetaElemento elemento={elemento} onAbrir={() => onAbrirEvento(elemento)} />
            </div>
          ))}
        </div>
      ) : null}

      {elementos.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-4 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CalendarPlus className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-medium">Día libre</p>
            <p className="text-sm text-muted-foreground">
              No tienes clases ni eventos para este día.
            </p>
          </div>
          <Button size="sm" onClick={() => onNuevoEvento(fecha)}>
            <CalendarPlus aria-hidden="true" />
            Agregar evento
          </Button>
        </div>
      ) : null}
    </section>
  )
}
