import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import type { Periodo } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'

import { TIPOS_PERIODO, etiquetaTipoPeriodo, esquemaPeriodo } from './esquemaPeriodo'
import type { DatosPeriodo } from './esquemaPeriodo'
import {
  activarPeriodo,
  actualizarPeriodo,
  crearPeriodo,
  eliminarPeriodo,
  listarPeriodos,
} from './serviciosPeriodos'

function valoresIniciales(periodo: Periodo | null): DatosPeriodo {
  return {
    nombre: periodo?.nombre ?? '',
    tipo: periodo?.tipo ?? 'semestre',
    fechaInicio: periodo?.fechaInicio ?? '',
    fechaFin: periodo?.fechaFin ?? '',
    activo: periodo?.activo ?? true,
  }
}

export function SeccionPeriodos() {
  const periodos = useLiveQuery(() => listarPeriodos(), [])
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [periodoEditando, setPeriodoEditando] = useState<Periodo | null>(null)
  const [periodoAEliminar, setPeriodoAEliminar] = useState<Periodo | null>(null)

  const formulario = useForm<DatosPeriodo>({
    resolver: zodResolver(esquemaPeriodo),
    defaultValues: valoresIniciales(null),
  })

  const errores = formulario.formState.errors

  function abrirCreacion() {
    setPeriodoEditando(null)
    formulario.reset(valoresIniciales(null))
    setDialogoAbierto(true)
  }

  function abrirEdicion(periodo: Periodo) {
    setPeriodoEditando(periodo)
    formulario.reset(valoresIniciales(periodo))
    setDialogoAbierto(true)
  }

  async function guardar(datos: DatosPeriodo) {
    try {
      if (periodoEditando) {
        await actualizarPeriodo(periodoEditando.id, datos)
        toast.success('Periodo actualizado.')
      } else {
        await crearPeriodo(datos)
        toast.success('Periodo creado.')
      }

      setDialogoAbierto(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar el periodo.'))
    }
  }

  async function activar(periodo: Periodo) {
    try {
      await activarPeriodo(periodo.id)
      toast.success(`"${periodo.nombre}" es ahora el periodo activo.`)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo activar el periodo.'))
    }
  }

  async function confirmarEliminacion() {
    if (!periodoAEliminar) return

    try {
      await eliminarPeriodo(periodoAEliminar.id)
      toast.success('Periodo eliminado.')
      setPeriodoAEliminar(null)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar el periodo.'))
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Periodos académicos</CardTitle>
          <CardDescription>
            Define semestres, trimestres o periodos personalizados y activa el que estás cursando.
          </CardDescription>
        </div>
        <Button size="sm" onClick={abrirCreacion}>
          <Plus aria-hidden="true" />
          Nuevo periodo
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {periodos === undefined ? (
          <Skeleton className="h-16 w-full" />
        ) : periodos.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Aún no hay periodos. Crea uno para empezar a registrar asignaturas y calificaciones.
          </p>
        ) : (
          periodos.map((periodo) => (
            <div
              key={periodo.id}
              className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{periodo.nombre}</span>
                  {periodo.activo ? <Badge>Activo</Badge> : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {etiquetaTipoPeriodo(periodo.tipo)} · {periodo.fechaInicio} → {periodo.fechaFin}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {periodo.activo ? null : (
                  <Button size="sm" variant="outline" onClick={() => activar(periodo)}>
                    <CheckCircle2 aria-hidden="true" />
                    Activar
                  </Button>
                )}
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Editar ${periodo.nombre}`}
                  onClick={() => abrirEdicion(periodo)}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Eliminar ${periodo.nombre}`}
                  onClick={() => setPeriodoAEliminar(periodo)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{periodoEditando ? 'Editar periodo' : 'Nuevo periodo'}</DialogTitle>
            <DialogDescription>
              Los periodos organizan tus asignaturas, horarios y calificaciones.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
            <div className="space-y-1.5">
              <Label htmlFor="nombre-periodo">Nombre</Label>
              <Input
                id="nombre-periodo"
                placeholder="Semestre 2026-1"
                {...formulario.register('nombre')}
              />
              {errores.nombre ? (
                <p className="text-xs text-destructive">{errores.nombre.message}</p>
              ) : null}
            </div>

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
                      {TIPOS_PERIODO.map((tipo) => (
                        <SelectItem key={tipo.valor} value={tipo.valor}>
                          {tipo.etiqueta}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fecha-inicio">Fecha de inicio</Label>
                <Input id="fecha-inicio" type="date" {...formulario.register('fechaInicio')} />
                {errores.fechaInicio ? (
                  <p className="text-xs text-destructive">{errores.fechaInicio.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fecha-fin">Fecha de fin</Label>
                <Input id="fecha-fin" type="date" {...formulario.register('fechaFin')} />
                {errores.fechaFin ? (
                  <p className="text-xs text-destructive">{errores.fechaFin.message}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Controller
                control={formulario.control}
                name="activo"
                render={({ field }) => (
                  <Checkbox
                    id="periodo-activo"
                    checked={field.value}
                    onCheckedChange={(valor) => field.onChange(valor === true)}
                  />
                )}
              />
              <Label htmlFor="periodo-activo">Marcar como periodo activo</Label>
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
        open={periodoAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setPeriodoAEliminar(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar periodo?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará “{periodoAEliminar?.nombre}”. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmarEliminacion}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
