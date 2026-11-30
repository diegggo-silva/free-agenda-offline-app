import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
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
import { Card, CardContent } from '@/components/ui/card'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { listarPeriodos } from '@/modulos/periodos/serviciosPeriodos'
import { listarProfesores } from '@/modulos/profesores/serviciosProfesores'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import type { Asignatura } from '@/tipos/entidades'
import { COLOR_ASIGNATURA_PREDETERMINADO, PALETA_ASIGNATURAS } from '@/utilidades/colores'
import { mensajeDeError } from '@/utilidades/errores'
import { cn } from '@/lib/utils'

import { ESCALAS, esquemaAsignatura, etiquetaEscala } from './esquemaAsignatura'
import type { DatosAsignatura } from './esquemaAsignatura'
import {
  actualizarAsignatura,
  crearAsignatura,
  eliminarAsignatura,
  listarAsignaturas,
} from './serviciosAsignaturas'

const SIN_PROFESOR = 'ninguno'
const ESCALA_PREDETERMINADA = 'predeterminada'

function valoresIniciales(
  asignatura: Asignatura | null,
  periodoPorDefecto: string,
): DatosAsignatura {
  return {
    nombre: asignatura?.nombre ?? '',
    codigo: asignatura?.codigo ?? '',
    periodoId: asignatura?.periodoId ?? periodoPorDefecto,
    profesorId: asignatura?.profesorId,
    color: asignatura?.color ?? COLOR_ASIGNATURA_PREDETERMINADO,
    creditos: asignatura?.creditos,
    horasEstudioSemanales: asignatura?.horasEstudioSemanales,
    aula: asignatura?.aula ?? '',
    notaMinima: asignatura?.notaMinima,
    escala: asignatura?.escala,
  }
}

export function SeccionAsignaturas() {
  const asignaturas = useLiveQuery(() => listarAsignaturas(), [])
  const periodos = useLiveQuery(() => listarPeriodos(), [])
  const profesores = useLiveQuery(() => listarProfesores(), [])
  const configuracion = useLiveQuery(() => obtenerConfiguracion(), [])

  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [asignaturaEditando, setAsignaturaEditando] = useState<Asignatura | null>(null)
  const [asignaturaAEliminar, setAsignaturaAEliminar] = useState<Asignatura | null>(null)

  const periodoPorDefecto = configuracion?.periodoActivoId ?? periodos?.[0]?.id ?? ''

  const formulario = useForm<DatosAsignatura>({
    resolver: zodResolver(esquemaAsignatura),
    defaultValues: valoresIniciales(null, ''),
  })

  const colorSeleccionado = formulario.watch('color')
  const errores = formulario.formState.errors

  const periodosPorId = new Map((periodos ?? []).map((periodo) => [periodo.id, periodo]))
  const profesoresPorId = new Map((profesores ?? []).map((profesor) => [profesor.id, profesor]))

  function abrirCreacion() {
    setAsignaturaEditando(null)
    formulario.reset(valoresIniciales(null, periodoPorDefecto))
    setDialogoAbierto(true)
  }

  function abrirEdicion(asignatura: Asignatura) {
    setAsignaturaEditando(asignatura)
    formulario.reset(valoresIniciales(asignatura, periodoPorDefecto))
    setDialogoAbierto(true)
  }

  async function guardar(datos: DatosAsignatura) {
    try {
      if (asignaturaEditando) {
        await actualizarAsignatura(asignaturaEditando.id, datos)
        toast.success('Asignatura actualizada.')
      } else {
        await crearAsignatura(datos)
        toast.success('Asignatura creada.')
      }

      setDialogoAbierto(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar la asignatura.'))
    }
  }

  async function confirmarEliminacion() {
    if (!asignaturaAEliminar) return

    try {
      await eliminarAsignatura(asignaturaAEliminar.id)
      toast.success('Asignatura eliminada.')
      setAsignaturaAEliminar(null)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar la asignatura.'))
    }
  }

  if (periodos !== undefined && periodos.length === 0) {
    return (
      <EstadoVacio
        icono={BookOpen}
        titulo="Primero crea un periodo"
        descripcion="Las asignaturas pertenecen a un periodo académico. Crea uno en Configuración para empezar."
        accion={
          <Button asChild size="sm">
            <Link to="/configuracion">Ir a Configuración</Link>
          </Button>
        }
        className="py-12"
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {asignaturas?.length ?? 0} {asignaturas?.length === 1 ? 'asignatura' : 'asignaturas'}
        </p>
        <Button size="sm" onClick={abrirCreacion} disabled={!periodoPorDefecto}>
          <Plus aria-hidden="true" />
          Nueva asignatura
        </Button>
      </div>

      {asignaturas === undefined ? (
        <Skeleton className="h-24 w-full" />
      ) : asignaturas.length === 0 ? (
        <EstadoVacio
          icono={BookOpen}
          titulo="Aún no hay asignaturas"
          descripcion="Crea tus materias con su color, profesor y horas de estudio para organizar todo lo demás."
          accion={
            <Button size="sm" onClick={abrirCreacion} disabled={!periodoPorDefecto}>
              <Plus aria-hidden="true" />
              Agregar la primera
            </Button>
          }
          className="py-12"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {asignaturas.map((asignatura) => {
            const periodo = periodosPorId.get(asignatura.periodoId)
            const profesor = asignatura.profesorId
              ? profesoresPorId.get(asignatura.profesorId)
              : undefined

            return (
              <Card key={asignatura.id}>
                <CardContent className="space-y-2 py-4">
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1 size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: asignatura.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{asignatura.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[asignatura.codigo, periodo?.nombre, profesor?.nombre]
                          .filter(Boolean)
                          .join(' · ') || 'Sin datos adicionales'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Editar ${asignatura.nombre}`}
                        onClick={() => abrirEdicion(asignatura)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Eliminar ${asignatura.nombre}`}
                        onClick={() => setAsignaturaAEliminar(asignatura)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {asignatura.creditos !== undefined ? (
                      <Badge variant="secondary">{asignatura.creditos} créditos</Badge>
                    ) : null}
                    {asignatura.horasEstudioSemanales !== undefined ? (
                      <Badge variant="secondary">{asignatura.horasEstudioSemanales} h/semana</Badge>
                    ) : null}
                    <Badge variant="outline">{etiquetaEscala(asignatura.escala)}</Badge>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {asignaturaEditando ? 'Editar asignatura' : 'Nueva asignatura'}
            </DialogTitle>
            <DialogDescription>
              El color se usará en el calendario, el horario y las calificaciones.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
            <div className="space-y-1.5">
              <Label htmlFor="nombre-asignatura">Nombre</Label>
              <Input
                id="nombre-asignatura"
                placeholder="Física"
                {...formulario.register('nombre')}
              />
              {errores.nombre ? (
                <p className="text-xs text-destructive">{errores.nombre.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="codigo-asignatura">Código</Label>
                <Input
                  id="codigo-asignatura"
                  placeholder="FIS-101"
                  {...formulario.register('codigo')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="aula-asignatura">Aula</Label>
                <Input
                  id="aula-asignatura"
                  placeholder="Aula 204"
                  {...formulario.register('aula')}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Periodo</Label>
                <Controller
                  control={formulario.control}
                  name="periodoId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        {(periodos ?? []).map((periodo) => (
                          <SelectItem key={periodo.id} value={periodo.id}>
                            {periodo.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errores.periodoId ? (
                  <p className="text-xs text-destructive">{errores.periodoId.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label>Profesor</Label>
                <Controller
                  control={formulario.control}
                  name="profesorId"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? SIN_PROFESOR}
                      onValueChange={(valor) =>
                        field.onChange(valor === SIN_PROFESOR ? undefined : valor)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sin profesor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={SIN_PROFESOR}>Sin profesor</SelectItem>
                        {(profesores ?? []).map((profesor) => (
                          <SelectItem key={profesor.id} value={profesor.id}>
                            {profesor.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="creditos-asignatura">Créditos</Label>
                <Input
                  id="creditos-asignatura"
                  type="number"
                  min={0}
                  max={60}
                  {...formulario.register('creditos', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.creditos ? (
                  <p className="text-xs text-destructive">{errores.creditos.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="horas-asignatura">Horas de estudio semanales</Label>
                <Input
                  id="horas-asignatura"
                  type="number"
                  min={0}
                  max={80}
                  {...formulario.register('horasEstudioSemanales', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.horasEstudioSemanales ? (
                  <p className="text-xs text-destructive">
                    {errores.horasEstudioSemanales.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Color</Label>
              <Controller
                control={formulario.control}
                name="color"
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {PALETA_ASIGNATURAS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`Color ${color}`}
                        aria-pressed={colorSeleccionado === color}
                        className={cn(
                          'size-7 rounded-full border-2 border-transparent transition',
                          colorSeleccionado === color && 'border-foreground',
                        )}
                        style={{ backgroundColor: color }}
                        onClick={() => field.onChange(color)}
                      />
                    ))}
                  </div>
                )}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Escala de calificación</Label>
                <Controller
                  control={formulario.control}
                  name="escala"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ESCALA_PREDETERMINADA}
                      onValueChange={(valor) =>
                        field.onChange(valor === ESCALA_PREDETERMINADA ? undefined : valor)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Predeterminada" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ESCALA_PREDETERMINADA}>
                          Usar la predeterminada
                        </SelectItem>
                        {ESCALAS.map((escala) => (
                          <SelectItem key={escala.valor} value={escala.valor}>
                            {escala.etiqueta}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nota-minima-asignatura">Nota mínima para aprobar</Label>
                <Input
                  id="nota-minima-asignatura"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  placeholder="Usar la de configuración"
                  {...formulario.register('notaMinima', {
                    setValueAs: (valor) => (valor === '' ? undefined : Number(valor)),
                  })}
                />
                {errores.notaMinima ? (
                  <p className="text-xs text-destructive">{errores.notaMinima.message}</p>
                ) : null}
              </div>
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
        open={asignaturaAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setAsignaturaAEliminar(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar asignatura?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará “{asignaturaAEliminar?.nombre}”. Esta acción no se puede deshacer.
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
