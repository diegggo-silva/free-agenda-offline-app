import { Bell, CalendarClock, CheckCircle2, GraduationCap, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { Recordatorio } from './calculosRecordatorios'
import { useRecordatorios } from './useRecordatorios'

function IconoRecordatorio({ recordatorio }: { recordatorio: Recordatorio }) {
  if (recordatorio.tipo === 'clase') {
    return <GraduationCap className="size-4" aria-hidden="true" />
  }

  return <CalendarClock className="size-4" aria-hidden="true" />
}

export function CampanaRecordatorios() {
  const datos = useRecordatorios()
  const recordatorios = datos?.recordatorios ?? []
  const notificacionesActivas = datos?.configuracion.notificacionesActivas ?? false
  const asignaturasPorId = new Map(
    (datos?.asignaturas ?? []).map((asignatura) => [asignatura.id, asignatura]),
  )

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Recordatorios (${recordatorios.length})`}
        >
          <Bell aria-hidden="true" />
          {recordatorios.length > 0 ? (
            <Badge className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full px-1 text-[10px]">
              {recordatorios.length > 9 ? '9+' : recordatorios.length}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Recordatorios</SheetTitle>
          <SheetDescription>
            Exámenes y entregas próximas, y las clases que te quedan hoy.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
          {recordatorios.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center">
              <CheckCircle2 className="size-6 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-medium">Sin avisos por ahora</p>
              <p className="text-xs text-muted-foreground">
                Cuando tengas un examen, una entrega o una clase pendiente hoy aparecerá aquí.
              </p>
            </div>
          ) : (
            recordatorios.map((recordatorio) => {
              const asignatura = recordatorio.asignaturaId
                ? asignaturasPorId.get(recordatorio.asignaturaId)
                : undefined

              return (
                <div
                  key={recordatorio.clave}
                  className="flex items-start gap-3 rounded-lg border p-3"
                >
                  <span
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                    style={
                      asignatura?.color
                        ? { backgroundColor: `${asignatura.color}22`, color: asignatura.color }
                        : undefined
                    }
                  >
                    <IconoRecordatorio recordatorio={recordatorio} />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium">{recordatorio.titulo}</p>
                    <p className="text-xs text-muted-foreground">{recordatorio.descripcion}</p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <SheetFooter>
          {notificacionesActivas ? (
            <p className="text-xs text-muted-foreground">
              Los avisos del navegador se muestran mientras la aplicación está abierta o instalada.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Activa las notificaciones para recibir avisos del navegador.{' '}
              <Link to="/configuracion" className="font-medium text-foreground underline">
                Ir a Configuración
              </Link>
            </p>
          )}
          <Button asChild variant="outline" size="sm">
            <Link to="/agenda">
              <Settings aria-hidden="true" />
              Ver agenda
            </Link>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
