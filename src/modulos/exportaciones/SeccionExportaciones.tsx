import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarPlus, FileSpreadsheet, FileDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { baseDatos } from '@/baseDatos/baseDatos'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { listarAsignaturas } from '@/modulos/asignaturas/serviciosAsignaturas'
import { listarEventos, listarExcepciones, listarHorarios } from '@/modulos/agenda/serviciosAgenda'
import { listarPeriodos } from '@/modulos/periodos/serviciosPeriodos'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import { fechaIso } from '@/utilidades/fechas'

import { generarCsvCalificaciones, generarNombreCsv } from './csv'
import { descargarTexto } from './descargar'
import { generarIcs, generarNombreIcs } from './ics'

export function SeccionExportaciones() {
  const datos = useLiveQuery(async () => {
    const configuracion = await obtenerConfiguracion()
    const periodos = await listarPeriodos()
    const periodo =
      periodos.find((elemento) => elemento.id === configuracion.periodoActivoId) ?? periodos[0]

    if (!periodo) {
      return {
        periodo: undefined,
        asignaturas: [],
        calificaciones: [],
        eventos: [],
        horarios: [],
        excepciones: [],
      }
    }

    const [asignaturas, eventos, horarios, excepciones, calificaciones] = await Promise.all([
      listarAsignaturas(periodo.id),
      listarEventos(periodo.id),
      listarHorarios(periodo.id),
      listarExcepciones(),
      baseDatos.calificaciones.where('periodoId').equals(periodo.id).toArray(),
    ])

    return { periodo, asignaturas, calificaciones, eventos, horarios, excepciones }
  }, [])

  const periodo = datos?.periodo

  function exportarCalendario() {
    if (!datos || !periodo) return

    try {
      const contenido = generarIcs({
        eventos: datos.eventos,
        horarios: datos.horarios,
        excepciones: datos.excepciones,
        asignaturas: datos.asignaturas,
        desde: periodo.fechaInicio,
        hasta: periodo.fechaFin,
      })

      descargarTexto(
        generarNombreIcs(periodo.fechaInicio, periodo.fechaFin),
        contenido,
        'text/calendar;charset=utf-8',
      )
      toast.success('Calendario exportado.')
    } catch {
      toast.error('No se pudo exportar el calendario.')
    }
  }

  function exportarCalificaciones() {
    if (!datos || !periodo) return

    try {
      const contenido = generarCsvCalificaciones({
        asignaturas: datos.asignaturas,
        calificaciones: datos.calificaciones,
      })

      descargarTexto(generarNombreCsv(fechaIso(new Date())), contenido, 'text/csv;charset=utf-8')
      toast.success('Calificaciones exportadas.')
    } catch {
      toast.error('No se pudieron exportar las calificaciones.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exportaciones</CardTitle>
        <CardDescription>
          Lleva tu calendario a otras aplicaciones o abre tus notas en una hoja de cálculo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {datos === undefined ? null : !periodo ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Crea un periodo y asignaturas para poder exportar tu información.{' '}
            <Link to="/configuracion" className="font-medium text-foreground underline">
              Ir a periodos
            </Link>
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <CalendarPlus className="size-4" aria-hidden="true" />
                <p className="text-sm font-medium">Calendario (.ics)</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Clases, exámenes y entregas del periodo activo para Google Calendar, Apple Calendar
                u Outlook.
              </p>
              <p className="text-xs text-muted-foreground">
                {datos.horarios.length} horario(s) · {datos.eventos.length} evento(s)
              </p>
              <Button type="button" size="sm" variant="outline" onClick={exportarCalendario}>
                <FileDown aria-hidden="true" />
                Exportar calendario
              </Button>
            </div>

            <div className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="size-4" aria-hidden="true" />
                <p className="text-sm font-medium">Calificaciones (.csv)</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Evaluaciones, notas, ponderaciones y aportes para Excel o Google Sheets.
              </p>
              <p className="text-xs text-muted-foreground">
                {datos.calificaciones.length} evaluación(es) · {datos.asignaturas.length}{' '}
                asignatura(s)
              </p>
              <Button type="button" size="sm" variant="outline" onClick={exportarCalificaciones}>
                <FileDown aria-hidden="true" />
                Exportar calificaciones
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
