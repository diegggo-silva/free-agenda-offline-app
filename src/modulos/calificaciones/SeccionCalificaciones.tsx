import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLiveQuery } from 'dexie-react-hooks'
import { Calculator, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { listarAsignaturas } from '@/modulos/asignaturas/serviciosAsignaturas'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import type { Calificacion, EscalaCalificacion } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'

import {
  calcularEstadoAprobacion,
  calcularResumen,
  formatearNota,
  maximoDeEscala,
  notaMinimaDeEscala,
  simularNotaNecesaria,
} from './calculos'
import type { ResultadoSimulacion } from './calculos'
import {
  ESTADOS_EVALUACION,
  TIPOS_EVALUACION,
  esquemaCalificacion,
  etiquetaTipoEvaluacion,
} from './esquemaCalificacion'
import type { DatosCalificacion } from './esquemaCalificacion'
import {
  actualizarCalificacion,
  crearCalificacion,
  eliminarCalificacion,
  listarCalificaciones,
} from './serviciosCalificaciones'

const ETIQUETAS_ESTADO = {
  sin_datos: 'Sin datos',
  aprobando: 'Aprobando',
  en_riesgo: 'En riesgo',
  reprobando: 'Reprobando',
} as const

function valoresIniciales(
  calificacion: Calificacion | null,
  notaMaxima: number,
): DatosCalificacion {
  return {
    nombre: calificacion?.nombre ?? '',
    tipo: calificacion?.tipo ?? 'tarea',
    estado: calificacion?.estado ?? 'pendiente',
    valor: calificacion?.valor,
    notaMaxima: calificacion?.notaMaxima ?? notaMaxima,
    pesoPorcentaje: calificacion?.pesoPorcentaje ?? 10,
    fecha: calificacion?.fecha ?? '',
    notas: calificacion?.notas ?? '',
  }
}

function formatearNumero(valor: number): string {
  return valor.toFixed(1).replace(/\.0$/, '')
}

function textoSimulacion(
  resultado: ResultadoSimulacion,
  escala: EscalaCalificacion | undefined,
  maximo: number,
): string {
  switch (resultado.tipo) {
    case 'necesita':
      return `Necesitas al menos ${formatearNota(resultado.notaNecesaria, escala)} de ${formatearNota(
        maximo,
        escala,
      )} en esa evaluación.`
    case 'ya_logrado':
      return 'Ya alcanzaste la nota objetivo: incluso con la nota mínima en esa evaluación seguirías por encima.'
    case 'imposible':
      return `Es imposible alcanzar la meta. Lo máximo que podrías lograr es ${formatearNota(
        resultado.notaMaximaPosible,
        escala,
      )}.`
    case 'invalido':
      return resultado.mensaje
  }
}

export function SeccionCalificaciones() {
  const asignaturas = useLiveQuery(() => listarAsignaturas(), [])
  const configuracion = useLiveQuery(() => obtenerConfiguracion(), [])
  const [asignaturaSeleccionadaId, setAsignaturaSeleccionadaId] = useState<string | null>(null)
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [calificacionEditando, setCalificacionEditando] = useState<Calificacion | null>(null)
  const [calificacionAEliminar, setCalificacionAEliminar] = useState<Calificacion | null>(null)
  const [pesoSimulacion, setPesoSimulacion] = useState('20')
  const [objetivoSimulacion, setObjetivoSimulacion] = useState('')

  const asignaturaSeleccionada =
    asignaturas?.find((asignatura) => asignatura.id === asignaturaSeleccionadaId) ??
    asignaturas?.[0]

  const calificaciones = useLiveQuery(
    () =>
      asignaturaSeleccionada
        ? listarCalificaciones(asignaturaSeleccionada.id)
        : Promise.resolve([]),
    [asignaturaSeleccionada?.id],
  )

  const escalaPorDefecto = configuracion?.escalaPorDefecto ?? '0-100'
  const escala = asignaturaSeleccionada?.escala
  const maximo = maximoDeEscala(escala, escalaPorDefecto)
  const notaMinima =
    asignaturaSeleccionada?.notaMinima ??
    notaMinimaDeEscala(escala, escalaPorDefecto, configuracion?.notaMinimaAprobar ?? 70)

  const formulario = useForm<DatosCalificacion>({
    resolver: zodResolver(esquemaCalificacion),
    defaultValues: valoresIniciales(null, 100),
  })

  const estadoFormulario = formulario.watch('estado')
  const errores = formulario.formState.errors

  const resumen = calcularResumen(calificaciones ?? [], maximo)
  const estado = calcularEstadoAprobacion(resumen.promedio, notaMinima)

  const resultadoSimulacion = simularNotaNecesaria({
    calificaciones: calificaciones ?? [],
    pesoNuevaEvaluacion: Number(pesoSimulacion),
    notaObjetivo: Number(objetivoSimulacion || notaMinima),
    maximo,
  })

  function abrirCreacion() {
    setCalificacionEditando(null)
    formulario.reset(valoresIniciales(null, maximo))
    setDialogoAbierto(true)
  }

  function abrirEdicion(calificacion: Calificacion) {
    setCalificacionEditando(calificacion)
    formulario.reset(valoresIniciales(calificacion, maximo))
    setDialogoAbierto(true)
  }

  async function guardar(datos: DatosCalificacion) {
    if (!asignaturaSeleccionada) return

    try {
      if (calificacionEditando) {
        await actualizarCalificacion(calificacionEditando.id, datos)
        toast.success('Calificación actualizada.')
      } else {
        await crearCalificacion(asignaturaSeleccionada.id, asignaturaSeleccionada.periodoId, datos)
        toast.success('Calificación creada.')
      }

      setDialogoAbierto(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar la calificación.'))
    }
  }

  async function confirmarEliminacion() {
    if (!calificacionAEliminar) return

    try {
      await eliminarCalificacion(calificacionAEliminar.id)
      toast.success('Calificación eliminada.')
      setCalificacionAEliminar(null)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar la calificación.'))
    }
  }

  if (asignaturas === undefined || configuracion === undefined) {
    return <Skeleton className="h-40 w-full" />
  }

  if (asignaturas.length === 0) {
    return (
      <EstadoVacio
        icono={GraduationCap}
        titulo="Primero crea una asignatura"
        descripcion="Las calificaciones pertenecen a una asignatura. Crea una para empezar a registrar tus notas."
        accion={
          <Button asChild size="sm">
            <Link to="/asignaturas">Ir a Asignaturas</Link>
          </Button>
        }
        className="py-12"
      />
    )
  }

  const varianteEstado =
    estado === 'aprobando'
      ? 'default'
      : estado === 'reprobando'
        ? 'destructive'
        : estado === 'en_riesgo'
          ? 'secondary'
          : 'outline'

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Select
            value={asignaturaSeleccionada?.id ?? ''}
            onValueChange={(valor) => setAsignaturaSeleccionadaId(valor)}
          >
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="Selecciona una asignatura" />
            </SelectTrigger>
            <SelectContent>
              {asignaturas.map((asignatura) => (
                <SelectItem key={asignatura.id} value={asignatura.id}>
                  {asignatura.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" onClick={abrirCreacion}>
          <Plus aria-hidden="true" />
          Nueva evaluación
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Promedio ponderado</CardTitle>
            <CardDescription>
              Peso calificado: {formatearNumero(resumen.pesoCalificado)}% de{' '}
              {formatearNumero(resumen.pesoTotal)}%
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end gap-3">
              <span className="text-4xl font-semibold tracking-tight">
                {resumen.promedio === null ? '—' : formatearNota(resumen.promedio, escala)}
              </span>
              <Badge variant={varianteEstado}>{ETIQUETAS_ESTADO[estado]}</Badge>
            </div>

            <div className="space-y-1">
              <Progress value={Math.min(100, resumen.pesoCalificado)} />
              <p className="text-xs text-muted-foreground">
                Nota mínima para aprobar: {formatearNota(notaMinima, escala)}
              </p>
            </div>

            {resumen.pesoTotal !== 100 ? (
              <p className="text-xs text-amber-600 dark:text-amber-500">
                El peso total configurado es {formatearNumero(resumen.pesoTotal)}%, no 100%.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="size-4" aria-hidden="true" />
              Simulador de nota
            </CardTitle>
            <CardDescription>
              ¿Qué nota necesitas en una evaluación futura para alcanzar tu objetivo?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="peso-simulacion">Peso de la evaluación (%)</Label>
                <Input
                  id="peso-simulacion"
                  type="number"
                  min={0}
                  max={100}
                  value={pesoSimulacion}
                  onChange={(evento) => setPesoSimulacion(evento.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="objetivo-simulacion">Nota objetivo</Label>
                <Input
                  id="objetivo-simulacion"
                  type="number"
                  min={0}
                  max={maximo}
                  step="0.1"
                  placeholder={formatearNota(notaMinima, escala)}
                  value={objetivoSimulacion}
                  onChange={(evento) => setObjetivoSimulacion(evento.target.value)}
                />
              </div>
            </div>
            <p className="rounded-md bg-muted p-3 text-sm">
              {textoSimulacion(resultadoSimulacion, escala, maximo)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evaluaciones</CardTitle>
          <CardDescription>
            {resumen.cantidadCalificadas} calificada(s) y {resumen.cantidadPendientes} pendiente(s).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {calificaciones === undefined ? (
            <Skeleton className="h-16 w-full" />
          ) : calificaciones.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Aún no hay evaluaciones para esta asignatura.
            </p>
          ) : (
            calificaciones.map((calificacion) => (
              <div
                key={calificacion.id}
                className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-medium">{calificacion.nombre}</span>
                    <Badge variant="outline">{etiquetaTipoEvaluacion(calificacion.tipo)}</Badge>
                    <Badge variant="secondary">
                      {formatearNumero(calificacion.pesoPorcentaje)}%
                    </Badge>
                    {calificacion.estado === 'pendiente' ? (
                      <Badge variant="outline">Pendiente</Badge>
                    ) : null}
                    {calificacion.estado === 'exenta' ? (
                      <Badge variant="outline">Exenta</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {calificacion.fecha ? `${calificacion.fecha} · ` : ''}
                    {calificacion.valor !== undefined
                      ? `${formatearNumero(calificacion.valor)} / ${formatearNumero(
                          calificacion.notaMaxima,
                        )}`
                      : 'Sin nota'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Editar ${calificacion.nombre}`}
                    onClick={() => abrirEdicion(calificacion)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Eliminar ${calificacion.nombre}`}
                    onClick={() => setCalificacionAEliminar(calificacion)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {calificacionEditando ? 'Editar evaluación' : 'Nueva evaluación'}
            </DialogTitle>
            <DialogDescription>
              Registra el peso y la nota. El promedio se calcula automáticamente.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
            <div className="space-y-1.5">
              <Label htmlFor="nombre-evaluacion">Nombre</Label>
              <Input
                id="nombre-evaluacion"
                placeholder="Examen parcial 1"
                {...formulario.register('nombre')}
              />
              {errores.nombre ? (
                <p className="text-xs text-destructive">{errores.nombre.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Tipo</Label>
                <Controller
                  control={formulario.control}
                  name="tipo"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIPOS_EVALUACION.map((tipo) => (
                          <SelectItem key={tipo.valor} value={tipo.valor}>
                            {tipo.etiqueta}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Controller
                  control={formulario.control}
                  name="estado"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {ESTADOS_EVALUACION.map((estadoEvaluacion) => (
                          <SelectItem key={estadoEvaluacion.valor} value={estadoEvaluacion.valor}>
                            {estadoEvaluacion.etiqueta}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="valor-evaluacion">Nota obtenida</Label>
                <Input
                  id="valor-evaluacion"
                  type="number"
                  min={0}
                  max={maximo}
                  step="0.1"
                  disabled={estadoFormulario !== 'calificada'}
                  {...formulario.register('valor', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.valor ? (
                  <p className="text-xs text-destructive">{errores.valor.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nota-maxima-evaluacion">Nota máxima</Label>
                <Input
                  id="nota-maxima-evaluacion"
                  type="number"
                  min={1}
                  step="0.1"
                  {...formulario.register('notaMaxima', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.notaMaxima ? (
                  <p className="text-xs text-destructive">{errores.notaMaxima.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="peso-evaluacion">Peso (%)</Label>
                <Input
                  id="peso-evaluacion"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  {...formulario.register('pesoPorcentaje', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.pesoPorcentaje ? (
                  <p className="text-xs text-destructive">{errores.pesoPorcentaje.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fecha-evaluacion">Fecha</Label>
                <Input id="fecha-evaluacion" type="date" {...formulario.register('fecha')} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notas-evaluacion">Notas</Label>
              <Textarea
                id="notas-evaluacion"
                placeholder="Temas, observaciones o criterios de evaluación"
                rows={3}
                {...formulario.register('notas')}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogoAbierto(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={formulario.formState.isSubmitting}>
                Guardar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={calificacionAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setCalificacionAEliminar(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar evaluación?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará “{calificacionAEliminar?.nombre}”. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmarEliminacion}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
