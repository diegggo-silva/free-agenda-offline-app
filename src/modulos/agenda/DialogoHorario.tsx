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
import type { Asignatura, Horario } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'
import { DIAS_SEMANA } from '@/utilidades/fechas'

import { esquemaHorario } from './esquemasAgenda'
import type { DatosHorario } from './esquemasAgenda'
import { actualizarHorario, crearHorario } from './serviciosAgenda'

type Propiedades = {
  abierto: boolean
  onOpenChange: (abierto: boolean) => void
  horario: Horario | null
  periodoId: string
  asignaturas: Asignatura[]
}

function valoresIniciales(horario: Horario | null, asignaturaId: string): DatosHorario {
  return {
    asignaturaId: horario?.asignaturaId ?? asignaturaId,
    diaSemana: horario?.diaSemana ?? 1,
    horaInicio: horario?.horaInicio ?? '',
    horaFin: horario?.horaFin ?? '',
    aula: horario?.aula ?? '',
  }
}

export function DialogoHorario({
  abierto,
  onOpenChange,
  horario,
  periodoId,
  asignaturas,
}: Propiedades) {
  const formulario = useForm<DatosHorario>({
    resolver: zodResolver(esquemaHorario),
    defaultValues: valoresIniciales(horario, asignaturas[0]?.id ?? ''),
  })

  const errores = formulario.formState.errors

  useEffect(() => {
    if (abierto) formulario.reset(valoresIniciales(horario, asignaturas[0]?.id ?? ''))
  }, [abierto, horario, asignaturas, formulario])

  async function guardar(datos: DatosHorario) {
    try {
      if (horario) {
        await actualizarHorario(horario.id, periodoId, datos)
        toast.success('Horario actualizado.')
      } else {
        await crearHorario(periodoId, datos)
        toast.success('Horario creado.')
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar el horario.'))
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{horario ? 'Editar horario' : 'Nuevo horario'}</DialogTitle>
          <DialogDescription>Define la clase recurrente dentro de la semana.</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
          <div className="space-y-1.5">
            <Label>Asignatura</Label>
            <Controller
              control={formulario.control}
              name="asignaturaId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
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
              )}
            />
            {errores.asignaturaId ? (
              <p className="text-xs text-destructive">{errores.asignaturaId.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label>Día de la semana</Label>
            <Controller
              control={formulario.control}
              name="diaSemana"
              render={({ field }) => (
                <Select
                  value={String(field.value)}
                  onValueChange={(valor) => field.onChange(Number(valor))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un día" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIAS_SEMANA.map((dia) => (
                      <SelectItem key={dia.valor} value={String(dia.valor)}>
                        {dia.etiqueta}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="hora-inicio-horario">Hora de inicio</Label>
              <Input id="hora-inicio-horario" type="time" {...formulario.register('horaInicio')} />
              {errores.horaInicio ? (
                <p className="text-xs text-destructive">{errores.horaInicio.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hora-fin-horario">Hora de fin</Label>
              <Input id="hora-fin-horario" type="time" {...formulario.register('horaFin')} />
              {errores.horaFin ? (
                <p className="text-xs text-destructive">{errores.horaFin.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="aula-horario">Aula</Label>
            <Input id="aula-horario" placeholder="Aula 204" {...formulario.register('aula')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={formulario.formState.isSubmitting}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
