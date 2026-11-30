import { useLiveQuery } from 'dexie-react-hooks'
import { addDays, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { AlarmClock, CalendarClock, ClipboardList, Plus, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

import { baseDatos } from '@/baseDatos/baseDatos'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { generarOcurrenciasSemana } from '@/modulos/agenda/calculosHorario'
import {
  calcularEstadoAprobacion,
  calcularResumen,
  formatearNota,
  maximoDeEscala,
  notaMinimaDeEscala,
} from '@/modulos/calificaciones/calculos'
import { listarAsignaturas } from '@/modulos/asignaturas/serviciosAsignaturas'
import { listarEventos, listarExcepciones, listarHorarios } from '@/modulos/agenda/serviciosAgenda'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import { COLOR_SIN_ASIGNATURA } from '@/utilidades/colores'
import { fechaIso, formatearHora, inicioDeSemana } from '@/utilidades/fechas'

type PromedioAsignatura = {
  id: string
  nombre: string
  color: string
  promedio: number | null
  notaMinima: number
  estado: 'sin_datos' | 'aprobando' | 'en_riesgo' | 'reprobando'
  escala: '0-10' | '0-20' | '0-100' | 'letras' | undefined
}

export function Tablero() {
  const datos = useLiveQuery(async () => {
    const configuracion = await obtenerConfiguracion()
    const periodoId = configuracion.periodoActivoId

    if (!periodoId) {
      return {
        configuracion,
        periodoId: undefined as string | undefined,
        asignaturas: [],
        proximoEvento: undefined,
        eventosSemana: 0,
        promedios: [] as PromedioAsignatura[],
        clasesHoy: [],
      }
    }

    const [asignaturas, eventos, horarios, excepciones, calificaciones] = await Promise.all([
      listarAsignaturas(periodoId),
      listarEventos(periodoId),
      listarHorarios(periodoId),
      listarExcepciones(),
      baseDatos.calificaciones.where('periodoId').equals(periodoId).toArray(),
    ])

    const ahora = new Date()
    const hoyIso = fechaIso(ahora)
    const inicioHoy = `${hoyIso}T00:00`
    const limiteSemana = format(addDays(ahora, 7), "yyyy-MM-dd'T'HH:mm")

    const proximoEvento = eventos
      .filter((evento) => evento.estado === 'pendiente' && evento.inicio >= `${hoyIso}T00:00`)
      .sort((a, b) => a.inicio.localeCompare(b.inicio))[0]

    const eventosSemana = eventos.filter(
      (evento) =>
        evento.estado === 'pendiente' &&
        evento.inicio >= inicioHoy &&
        evento.inicio <= limiteSemana,
    ).length

    const inicioSemanaActual = inicioDeSemana(ahora, configuracion.inicioSemana)
    const clasesHoy = generarOcurrenciasSemana(horarios, excepciones, inicioSemanaActual)
      .filter((ocurrencia) => ocurrencia.fecha === hoyIso && !ocurrencia.cancelada)
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))

    const promedios: PromedioAsignatura[] = asignaturas.map((asignatura) => {
      const calificacionesAsignatura = calificaciones.filter(
        (calificacion) => calificacion.asignaturaId === asignatura.id,
      )
      const maximo = maximoDeEscala(asignatura.escala, configuracion.escalaPorDefecto)
      const notaMinima =
        asignatura.notaMinima ??
        notaMinimaDeEscala(
          asignatura.escala,
          configuracion.escalaPorDefecto,
          configuracion.notaMinimaAprobar,
        )
      const resumen = calcularResumen(calificacionesAsignatura, maximo)

      return {
        id: asignatura.id,
        nombre: asignatura.nombre,
        color: asignatura.color,
        promedio: resumen.promedio,
        notaMinima,
        estado: calcularEstadoAprobacion(resumen.promedio, notaMinima),
        escala: asignatura.escala,
      }
    })

    return {
      configuracion,
      periodoId,
      asignaturas,
      proximoEvento,
      eventosSemana,
      promedios,
      clasesHoy,
    }
  }, [])

  const configuracion = datos?.configuracion
  const asignaturasPorId = new Map(
    (datos?.asignaturas ?? []).map((asignatura) => [asignatura.id, asignatura]),
  )
  const escalaPorDefecto = configuracion?.escalaPorDefecto ?? '0-100'
  const promediosConNota = (datos?.promedios ?? []).filter((promedio) => promedio.promedio !== null)
  const promedioGeneral =
    promediosConNota.length > 0
      ? promediosConNota.reduce(
          (total, promedio) =>
            total +
            ((promedio.promedio ?? 0) / maximoDeEscala(promedio.escala, escalaPorDefecto)) * 100,
          0,
        ) / promediosConNota.length
      : null
  const enRiesgo = (datos?.promedios ?? []).filter(
    (promedio) => promedio.estado === 'en_riesgo' || promedio.estado === 'reprobando',
  ).length

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Tablero"
        descripcion="Resumen de tu actividad académica."
        acciones={
          <>
            <Badge variant="secondary">
              {datos?.periodoId ? 'Periodo activo' : 'Sin periodo activo'}
            </Badge>
            <Button asChild size="sm">
              <Link to="/asignaturas">
                <Plus aria-hidden="true" />
                Agregar asignatura
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Próximo examen o entrega</CardTitle>
            <CardDescription>Lo más cercano que tienes por delante.</CardDescription>
            <CardAction>
              <Badge variant="outline">{datos?.proximoEvento ? 'Pendiente' : 'Al día'}</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {datos?.proximoEvento ? (
              <div className="space-y-2 rounded-lg border p-4">
                <p className="font-medium">{datos.proximoEvento.titulo}</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(datos.proximoEvento.inicio), "EEEE d 'de' MMMM, HH:mm", {
                    locale: es,
                  })}
                </p>
                {datos.proximoEvento.asignaturaId ? (
                  <Badge variant="secondary">
                    {asignaturasPorId.get(datos.proximoEvento.asignaturaId)?.nombre ?? 'Asignatura'}
                  </Badge>
                ) : null}
              </div>
            ) : (
              <EstadoVacio
                icono={AlarmClock}
                titulo="Nada pendiente por ahora"
                descripcion="Cuando registres un examen o una entrega aparecerá aquí."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Carga de trabajo</CardTitle>
            <CardDescription>Tareas y entregas pendientes en los próximos 7 días.</CardDescription>
          </CardHeader>
          <CardContent>
            {datos && datos.eventosSemana > 0 ? (
              <div className="space-y-2 rounded-lg border p-4">
                <p className="text-3xl font-semibold tracking-tight">{datos.eventosSemana}</p>
                <p className="text-sm text-muted-foreground">
                  evento(s) pendiente(s) en la próxima semana.
                </p>
                <Button asChild size="sm" variant="outline">
                  <Link to="/agenda">Ver agenda</Link>
                </Button>
              </div>
            ) : (
              <EstadoVacio
                icono={ClipboardList}
                titulo="Semana despejada"
                descripcion="Aquí verás cuántas tareas tienes pendientes en los próximos 7 días."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Promedio del periodo</CardTitle>
            <CardDescription>Promedio ponderado general y por asignatura.</CardDescription>
            <CardAction>
              <Badge variant={enRiesgo > 0 ? 'destructive' : 'outline'}>
                {enRiesgo > 0 ? `${enRiesgo} en riesgo` : 'Sin alertas'}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {promediosConNota.length > 0 ? (
              <>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-semibold tracking-tight">
                    {formatearNota(promedioGeneral ?? 0, '0-100')}%
                  </span>
                  <span className="pb-1 text-sm text-muted-foreground">promedio general</span>
                </div>
                <div className="space-y-2">
                  {datos?.promedios.slice(0, 4).map((promedio) => (
                    <div key={promedio.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: promedio.color }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{promedio.nombre}</span>
                        </div>
                        <span className="text-muted-foreground">
                          {promedio.promedio === null
                            ? '—'
                            : formatearNota(promedio.promedio, promedio.escala)}
                        </span>
                      </div>
                      <Progress
                        value={
                          promedio.promedio === null
                            ? 0
                            : Math.min(
                                100,
                                (promedio.promedio /
                                  maximoDeEscala(
                                    promedio.escala,
                                    configuracion?.escalaPorDefecto ?? '0-100',
                                  )) *
                                  100,
                              )
                        }
                      />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EstadoVacio
                icono={TrendingUp}
                titulo="Aún no hay notas"
                descripcion="Registra tus evaluaciones para ver tu promedio y saber si estás aprobando."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Horario de hoy</CardTitle>
            <CardDescription>Las clases que tocan hoy según tu horario.</CardDescription>
          </CardHeader>
          <CardContent>
            {datos && datos.clasesHoy.length > 0 ? (
              <div className="space-y-2">
                {datos.clasesHoy.map((ocurrencia) => {
                  const asignatura = asignaturasPorId.get(ocurrencia.horario.asignaturaId)
                  return (
                    <div
                      key={`${ocurrencia.horario.id}-${ocurrencia.fecha}`}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: asignatura?.color ?? COLOR_SIN_ASIGNATURA }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{asignatura?.nombre ?? 'Clase'}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatearHora(
                            ocurrencia.horaInicio,
                            configuracion?.formatoHora ?? '24h',
                          )}{' '}
                          – {formatearHora(ocurrencia.horaFin, configuracion?.formatoHora ?? '24h')}
                          {ocurrencia.aula ? ` · ${ocurrencia.aula}` : ''}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <EstadoVacio
                icono={CalendarClock}
                titulo="Sin clases registradas para hoy"
                descripcion="Configura tu horario semanal para ver aquí las clases del día."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
