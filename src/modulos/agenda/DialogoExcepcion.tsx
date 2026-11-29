import { useEffect } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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
import { mensajeDeError } from '@/utilidades/errores'

import type { OcurrenciaClase } from './calculosHorario'
import { esquemaExcepcion } from './esquemasAgenda'
import type { DatosExcepcion } from './esquemasAgenda'
import { eliminarExcepcion, guardarExcepcion } from './serviciosAgenda'

type Propiedades = {
  abierto: boolean
  onOpenChange: (abierto: boolean) => void
  ocurrencia: OcurrenciaClase | null
}

function valoresIniciales(ocurrencia: OcurrenciaClase | null): DatosExcepcion {
  return {
    tipo: ocurrencia?.excepcion?.tipo ?? 'cancelada',
    nuevaHoraInicio: ocurrencia?.excepcion?.nuevaHoraInicio ?? ocurrencia?.horaInicio ?? '',
    nuevaHoraFin: ocurrencia?.excepcion?.nuevaHoraFin ?? ocurrencia?.horaFin ?? '',
    nuevaAula: ocurrencia?.excepcion?.nuevaAula ?? ocurrencia?.aula ?? '',
    motivo: ocurrencia?.excepcion?.motivo ?? '',
  }
}

export function DialogoExcepcion({ abierto, onOpenChange, ocurrencia }: Propiedades) {
  const formulario = useForm<DatosExcepcion>({
    resolver: zodResolver(esquemaExcepcion),
    defaultValues: valoresIniciales(ocurrencia),
  })

  const tipo = formulario.watch('tipo')
  const errores = formulario.formState.errors

  useEffect(() => {
    if (abierto) formulario.reset(valoresIniciales(ocurrencia))
  }, [abierto, ocurrencia, formulario])

  async function guardar(datos: DatosExcepcion) {
    if (!ocurrencia) return

    try {
      await guardarExcepcion(ocurrencia.horario.id, ocurrencia.fecha, datos)
      toast.success('Excepción guardada.')
      onOpenChange(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar la excepción.'))
    }
  }

  async function restaurar() {
    if (!ocurrencia?.excepcion) return

    try {
      await eliminarExcepcion(ocurrencia.excepcion.id)
      toast.success('Horario restaurado.')
      onOpenChange(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo restaurar el horario.'))
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excepción de clase</DialogTitle>
          <DialogDescription>
            {ocurrencia
              ? `Clase del ${ocurrencia.fecha}`
              : 'Modifica esta clase para una fecha específica.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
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
                    <SelectItem value="cancelada">Cancelar esta clase</SelectItem>
                    <SelectItem value="reprogramada">Reprogramar esta clase</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {tipo === 'reprogramada' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nueva-hora-inicio">Nueva hora de inicio</Label>
                <Input
                  id="nueva-hora-inicio"
                  type="time"
                  {...formulario.register('nuevaHoraInicio')}
                />
                {errores.nuevaHoraInicio ? (
                  <p className="text-xs text-destructive">{errores.nuevaHoraInicio.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nueva-hora-fin">Nueva hora de fin</Label>
                <Input id="nueva-hora-fin" type="time" {...formulario.register('nuevaHoraFin')} />
                {errores.nuevaHoraFin ? (
                  <p className="text-xs text-destructive">{errores.nuevaHoraFin.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="nueva-aula">Nueva aula</Label>
                <Input
                  id="nueva-aula"
                  placeholder="Aula 204"
                  {...formulario.register('nuevaAula')}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="motivo-excepcion">Motivo</Label>
            <Textarea
              id="motivo-excepcion"
              rows={2}
              placeholder="Feriado, profesor ausente, etc."
              {...formulario.register('motivo')}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-between">
            {ocurrencia?.excepcion ? (
              <Button type="button" variant="ghost" onClick={restaurar}>
                Restaurar original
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
