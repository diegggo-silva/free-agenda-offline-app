import { useState } from 'react'

import { useLiveQuery } from 'dexie-react-hooks'
import { AlertTriangle, HardDrive, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { baseDatos } from '@/baseDatos/baseDatos'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { borrarTodosLosDatos } from '@/servicios/respaldo'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import { mensajeDeError } from '@/utilidades/errores'
import { formatearFecha } from '@/utilidades/fechas'

const PALABRA_CONFIRMACION = 'ELIMINAR'

export function SeccionSeguridad() {
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [confirmacion, setConfirmacion] = useState('')

  const datos = useLiveQuery(async () => {
    const configuracion = await obtenerConfiguracion()

    return {
      configuracion,
      periodos: await baseDatos.periodos.count(),
      profesores: await baseDatos.profesores.count(),
      asignaturas: await baseDatos.asignaturas.count(),
      horarios: await baseDatos.horarios.count(),
      eventos: await baseDatos.eventos.count(),
      calificaciones: await baseDatos.calificaciones.count(),
    }
  }, [])

  const ultimoRespaldo = datos?.configuracion.ultimoRespaldoEn
  const puedeBorrar = confirmacion.trim().toUpperCase() === PALABRA_CONFIRMACION

  async function borrarTodo() {
    if (!puedeBorrar) return

    try {
      await borrarTodosLosDatos()
      setDialogoAbierto(false)
      setConfirmacion('')
      toast.success('Todos los datos fueron eliminados. Recargando…')
      window.setTimeout(() => window.location.reload(), 800)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudieron borrar los datos.'))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Seguridad y datos
        </CardTitle>
        <CardDescription>
          Todo se guarda solo en este dispositivo, sin cuentas ni servidores. Mantén un respaldo
          actualizado: borrar la caché del navegador elimina la información.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <HardDrive className="size-3" aria-hidden="true" />
            Periodos: {datos?.periodos ?? 0}
          </Badge>
          <Badge variant="secondary">Profesores: {datos?.profesores ?? 0}</Badge>
          <Badge variant="secondary">Asignaturas: {datos?.asignaturas ?? 0}</Badge>
          <Badge variant="secondary">Horarios: {datos?.horarios ?? 0}</Badge>
          <Badge variant="secondary">Eventos: {datos?.eventos ?? 0}</Badge>
          <Badge variant="secondary">Calificaciones: {datos?.calificaciones ?? 0}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <p className="text-sm">
            Último respaldo:{' '}
            <span className="font-medium">
              {ultimoRespaldo
                ? formatearFecha(ultimoRespaldo, "d 'de' MMMM 'de' yyyy, HH:mm")
                : 'nunca'}
            </span>
          </p>
          {ultimoRespaldo ? null : (
            <Badge variant="destructive">
              <AlertTriangle className="size-3" aria-hidden="true" />
              Exporta un respaldo
            </Badge>
          )}
        </div>

        <div className="space-y-2 rounded-lg border border-destructive/40 p-3">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-destructive">Zona de peligro</p>
            <p className="text-xs text-muted-foreground">
              Elimina periodos, asignaturas, horarios, eventos y calificaciones de este dispositivo.
              Esta acción no se puede deshacer.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDialogoAbierto(true)}
          >
            <Trash2 aria-hidden="true" />
            Borrar todos los datos
          </Button>
        </div>
      </CardContent>

      <AlertDialog
        open={dialogoAbierto}
        onOpenChange={(abierto) => {
          setDialogoAbierto(abierto)
          if (!abierto) setConfirmacion('')
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar todos los datos?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará toda la información guardada en este navegador. Exporta un respaldo antes
              de continuar. Escribe <strong>{PALABRA_CONFIRMACION}</strong> para confirmar.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="confirmar-borrado">Confirmación</Label>
            <Input
              id="confirmar-borrado"
              value={confirmacion}
              autoComplete="off"
              onChange={(evento) => setConfirmacion(evento.target.value)}
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={borrarTodo}
              disabled={!puedeBorrar}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Borrar todo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
