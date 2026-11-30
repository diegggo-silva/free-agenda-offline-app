import { useState } from 'react'

import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import type { Asignatura, Horario } from '@/tipos/entidades'
import { COLOR_SIN_ASIGNATURA } from '@/utilidades/colores'
import { mensajeDeError } from '@/utilidades/errores'
import { DIAS_SEMANA, etiquetaDia, formatearHora } from '@/utilidades/fechas'

import { DialogoHorario } from './DialogoHorario'
import { eliminarHorario } from './serviciosAgenda'

type Propiedades = {
  horarios: Horario[]
  asignaturas: Asignatura[]
  periodoId: string
  formatoHora: '12h' | '24h'
}

export function ListaHorarioSemanal({
  horarios,
  asignaturas,
  periodoId,
  formatoHora,
}: Propiedades) {
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [horarioEditando, setHorarioEditando] = useState<Horario | null>(null)
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))

  function abrirCreacion() {
    setHorarioEditando(null)
    setDialogoAbierto(true)
  }

  function abrirEdicion(horario: Horario) {
    setHorarioEditando(horario)
    setDialogoAbierto(true)
  }

  async function eliminar(horario: Horario) {
    const asignatura = asignaturasPorId.get(horario.asignaturaId)
    const confirmado = window.confirm(
      `¿Eliminar la clase de ${asignatura?.nombre ?? 'esta asignatura'} el ${etiquetaDia(horario.diaSemana)}?`,
    )
    if (!confirmado) return

    try {
      await eliminarHorario(horario.id)
      toast.success('Horario eliminado.')
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar el horario.'))
    }
  }

  const horariosPorDia = DIAS_SEMANA.map((dia) => ({
    ...dia,
    horarios: horarios.filter((horario) => horario.diaSemana === dia.valor),
  })).filter((grupo) => grupo.horarios.length > 0)

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Horario semanal</CardTitle>
          <CardDescription>
            Clases recurrentes. Las excepciones se gestionan desde la vista semanal.
          </CardDescription>
        </div>
        <Button size="sm" onClick={abrirCreacion} disabled={asignaturas.length === 0}>
          <Plus aria-hidden="true" />
          Nuevo horario
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {asignaturas.length === 0 ? (
          <EstadoVacio
            icono={Plus}
            titulo="Primero crea una asignatura"
            descripcion="Necesitas al menos una asignatura para definir tu horario semanal."
            className="py-8"
          />
        ) : horarios.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Aún no hay horarios. Agrega tus clases recurrentes para verlas en la semana.
          </p>
        ) : (
          horariosPorDia.map((grupo) => (
            <div key={grupo.valor} className="space-y-2">
              <p className="text-sm font-medium">{grupo.etiqueta}</p>
              {grupo.horarios.map((horario) => {
                const asignatura = asignaturasPorId.get(horario.asignaturaId)
                return (
                  <div
                    key={horario.id}
                    className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: asignatura?.color ?? COLOR_SIN_ASIGNATURA }}
                          aria-hidden="true"
                        />
                        <span className="font-medium">{asignatura?.nombre ?? 'Asignatura'}</span>
                        <Badge variant="outline">
                          {formatearHora(horario.horaInicio, formatoHora)} –{' '}
                          {formatearHora(horario.horaFin, formatoHora)}
                        </Badge>
                      </div>
                      {horario.aula ? (
                        <p className="text-xs text-muted-foreground">Aula: {horario.aula}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Editar horario de ${asignatura?.nombre ?? 'asignatura'}`}
                        onClick={() => abrirEdicion(horario)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Eliminar horario de ${asignatura?.nombre ?? 'asignatura'}`}
                        onClick={() => eliminar(horario)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))
        )}
      </CardContent>

      <DialogoHorario
        abierto={dialogoAbierto}
        onOpenChange={setDialogoAbierto}
        horario={horarioEditando}
        periodoId={periodoId}
        asignaturas={asignaturas}
      />
    </Card>
  )
}
