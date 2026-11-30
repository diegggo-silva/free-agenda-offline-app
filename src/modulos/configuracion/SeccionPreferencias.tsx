import { useEffect, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLiveQuery } from 'dexie-react-hooks'
import { BellRing } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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
import { guardarConfiguracion, obtenerConfiguracion } from '@/servicios/configuracion'
import {
  etiquetaEstadoPermiso,
  obtenerEstadoPermiso,
  solicitarPermisoNotificaciones,
} from '@/servicios/notificaciones'
import type { EstadoPermisoNotificaciones } from '@/servicios/notificaciones'
import type { Configuracion } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'

import { ESCALAS, esquemaPreferencias, temaParaNext } from './esquemaPreferencias'
import type { DatosPreferencias } from './esquemaPreferencias'

function valoresIniciales(configuracion: Partial<Configuracion>): DatosPreferencias {
  return {
    tema: configuracion.tema ?? 'sistema',
    inicioSemana: configuracion.inicioSemana ?? 1,
    formatoHora: configuracion.formatoHora ?? '24h',
    escalaPorDefecto: configuracion.escalaPorDefecto ?? '0-100',
    notaMinimaAprobar: configuracion.notaMinimaAprobar ?? 70,
    notificacionesActivas: configuracion.notificacionesActivas ?? false,
    modoExamenDias: configuracion.modoExamenDias ?? 3,
  }
}

export function SeccionPreferencias() {
  const configuracion = useLiveQuery(() => obtenerConfiguracion(), [])
  const { setTheme } = useTheme()
  const [estadoPermiso, setEstadoPermiso] = useState<EstadoPermisoNotificaciones>(() =>
    obtenerEstadoPermiso(),
  )

  const formulario = useForm<DatosPreferencias>({
    resolver: zodResolver(esquemaPreferencias),
    defaultValues: valoresIniciales({}),
  })

  const errores = formulario.formState.errors

  useEffect(() => {
    if (configuracion) formulario.reset(valoresIniciales(configuracion))
  }, [configuracion, formulario])

  async function guardar(datos: DatosPreferencias) {
    try {
      await guardarConfiguracion(datos)
      setTheme(temaParaNext(datos.tema))
      toast.success('Preferencias guardadas.')
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudieron guardar las preferencias.'))
    }
  }

  async function activarNotificaciones() {
    const estado = await solicitarPermisoNotificaciones()
    setEstadoPermiso(estado)

    if (estado === 'concedido') {
      formulario.setValue('notificacionesActivas', true)
      toast.success('Permiso concedido. Guarda las preferencias para activar los avisos.')
      return
    }

    if (estado === 'denegado') {
      toast.error(
        'El navegador bloqueó las notificaciones. Habilítalas desde sus ajustes del sitio.',
      )
      return
    }

    if (estado === 'no-soportado') {
      toast.error('Este navegador no soporta notificaciones del sistema.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferencias</CardTitle>
        <CardDescription>
          Personaliza el tema, las fechas, las calificaciones y los recordatorios.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {configuracion === undefined ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Tema</Label>
                <Controller
                  control={formulario.control}
                  name="tema"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sistema">Sistema</SelectItem>
                        <SelectItem value="claro">Claro</SelectItem>
                        <SelectItem value="oscuro">Oscuro</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Inicio de la semana</Label>
                <Controller
                  control={formulario.control}
                  name="inicioSemana"
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(valor) => field.onChange(Number(valor) as 0 | 1)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Lunes</SelectItem>
                        <SelectItem value="0">Domingo</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Formato de hora</Label>
                <Controller
                  control={formulario.control}
                  name="formatoHora"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="24h">24 horas (14:30)</SelectItem>
                        <SelectItem value="12h">12 horas (2:30 p. m.)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Escala de calificación por defecto</Label>
                <Controller
                  control={formulario.control}
                  name="escalaPorDefecto"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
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
                <Label htmlFor="nota-minima">Nota mínima para aprobar</Label>
                <Input
                  id="nota-minima"
                  type="number"
                  step="0.01"
                  min="0"
                  {...formulario.register('notaMinimaAprobar', { valueAsNumber: true })}
                />
                {errores.notaMinimaAprobar ? (
                  <p className="text-xs text-destructive">{errores.notaMinimaAprobar.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dias-aviso">Días de aviso antes de un examen o entrega</Label>
                <Input
                  id="dias-aviso"
                  type="number"
                  step="1"
                  min="1"
                  max="30"
                  {...formulario.register('modoExamenDias', { valueAsNumber: true })}
                />
                {errores.modoExamenDias ? (
                  <p className="text-xs text-destructive">{errores.modoExamenDias.message}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-3 rounded-lg border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Notificaciones</p>
                  <p className="text-xs text-muted-foreground">
                    Avisos de exámenes, entregas y clases de hoy. En web solo funcionan con la
                    aplicación abierta o instalada.
                  </p>
                </div>
                <Badge variant={estadoPermiso === 'concedido' ? 'secondary' : 'outline'}>
                  {etiquetaEstadoPermiso(estadoPermiso)}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Controller
                  control={formulario.control}
                  name="notificacionesActivas"
                  render={({ field }) => (
                    <Checkbox
                      id="notificaciones-activas"
                      checked={field.value}
                      onCheckedChange={(valor) => field.onChange(valor === true)}
                    />
                  )}
                />
                <Label htmlFor="notificaciones-activas">Activar recordatorios</Label>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={activarNotificaciones}
                disabled={estadoPermiso === 'concedido' || estadoPermiso === 'no-soportado'}
              >
                <BellRing aria-hidden="true" />
                {estadoPermiso === 'denegado'
                  ? 'Revisar permisos del navegador'
                  : 'Permitir notificaciones'}
              </Button>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={formulario.formState.isSubmitting}>
                Guardar preferencias
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
