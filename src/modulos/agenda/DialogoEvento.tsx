import { useEffect } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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
import { Textarea } from '@/components/ui/textarea'
import type { Asignatura, Evento } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'
import { fechaDeIso, horaDeIso } from '@/utilidades/fechas'

import { ESTADOS_EVENTO, TIPOS_EVENTO, esquemaEvento } from './esquemasAgenda'
import type { DatosEvento } from './esquemasAgenda'
import { actualizarEvento, crearEvento, eliminarEvento } from './serviciosAgenda'

const SIN_ASIGNATURA = 'ninguna'

type Propiedades = {
  abierto: boolean
  onOpenChange: (abierto: boolean) => void
  evento: Evento | null
  fechaInicial: string
  periodoId: string
  asignaturas: Asignatura[]
}

function valoresIniciales(evento: Evento | null, fechaInicial: string): DatosEvento {
  return {
    titulo: evento?.titulo ?? '',
    tipo: evento?.tipo ?? 'tarea',
    estado: evento?.estado ?? 'pendiente',
    asignaturaId: evento?.asignaturaId,
    fecha: evento ? fechaDeIso(evento.inicio) : fechaInicial,
    horaInicio: evento && !evento.todoElDia ? horaDeIso(evento.inicio) : '',
    horaFin: evento?.fin ? horaDeIso(evento.fin) : '',
    todoElDia: evento?.todoElDia ?? false,
    ubicacion: evento?.ubicacion ?? '',
    descripcion: evento?.descripcion ?? '',
  }
}

export function DialogoEvento({
  abierto,
  onOpenChange,
  evento,
  fechaInicial,
  periodoId,
  asignaturas,
}: Propiedades) {
  const formulario = useForm<DatosEvento>({
    resolver: zodResolver(esquemaEvento),
    defaultValues: valoresIniciales(evento, fechaInicial),
  })

  const todoElDia = formulario.watch('todoElDia')
  const errores = formulario.formState.errors

  useEffect(() => {
    if (abierto) formulario.reset(valoresIniciales(evento, fechaInicial))
  }, [abierto, evento, fechaInicial, formulario])

  async function guardar(datos: DatosEvento) {
    try {
      if (evento) {
        await actualizarEvento(evento.id, periodoId, datos)
        toast.success('Evento actualizado.')
      } else {
        await crearEvento(periodoId, datos)
        toast.success('Evento creado.')
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar el evento.'))
    }
  }

  async function eliminar() {
    if (!evento) return
    if (!window.confirm(`¿Eliminar el evento "${evento.titulo}"?`)) return

    try {
      await eliminarEvento(evento.id)
      toast.success('Evento eliminado.')
      onOpenChange(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar el evento.'))
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{evento ? 'Editar evento' : 'Nuevo evento'}</DialogTitle>
          <DialogDescription>Exámenes, tareas, clases extra u otros eventos.</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
          <div className="space-y-1.5">
            <Label htmlFor="titulo-evento">Título</Label>
            <Input
              id="titulo-evento"
              placeholder="Examen parcial"
              {...formulario.register('titulo')}
            />
            {errores.titulo ? (
              <p className="text-xs text-destructive">{errores.titulo.message}</p>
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
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_EVENTO.map((tipo) => (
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
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTADOS_EVENTO.map((estado) => (
                        <SelectItem key={estado.valor} value={estado.valor}>
                          {estado.etiqueta}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Asignatura</Label>
            <Controller
              control={formulario.control}
              name="asignaturaId"
              render={({ field }) => (
                <Select
                  value={field.value ?? SIN_ASIGNATURA}
                  onValueChange={(valor) =>
                    field.onChange(valor === SIN_ASIGNATURA ? undefined : valor)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sin asignatura" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SIN_ASIGNATURA}>Sin asignatura</SelectItem>
                    {asignaturas.map((asignatura) => (
                      <SelectItem key={asignatura.id} value={asignatura.id}>
                        {asignatura.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="fecha-evento">Fecha</Label>
              <Input id="fecha-evento" type="date" {...formulario.register('fecha')} />
              {errores.fecha ? (
                <p className="text-xs text-destructive">{errores.fecha.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hora-inicio-evento">Hora inicio</Label>
              <Input
                id="hora-inicio-evento"
                type="time"
                disabled={todoElDia}
                {...formulario.register('horaInicio')}
              />
              {errores.horaInicio ? (
                <p className="text-xs text-destructive">{errores.horaInicio.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hora-fin-evento">Hora fin</Label>
              <Input
                id="hora-fin-evento"
                type="time"
                disabled={todoElDia}
                {...formulario.register('horaFin')}
              />
              {errores.horaFin ? (
                <p className="text-xs text-destructive">{errores.horaFin.message}</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Controller
              control={formulario.control}
              name="todoElDia"
              render={({ field }) => (
                <Checkbox
                  id="todo-el-dia"
                  checked={field.value}
                  onCheckedChange={(valor) => field.onChange(valor === true)}
                />
              )}
            />
            <Label htmlFor="todo-el-dia">Todo el día</Label>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ubicacion-evento">Ubicación</Label>
            <Input
              id="ubicacion-evento"
              placeholder="Aula 204"
              {...formulario.register('ubicacion')}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="descripcion-evento">Descripción</Label>
            <Textarea
              id="descripcion-evento"
              rows={3}
              placeholder="Detalles del evento"
              {...formulario.register('descripcion')}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-between">
            {evento ? (
              <Button type="button" variant="ghost" className="text-destructive" onClick={eliminar}>
                Eliminar
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={formulario.formState.isSubmitting}>
                Guardar
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
