import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLiveQuery } from 'dexie-react-hooks'
import { Mail, MessageCircle, Pencil, Phone, Plus, Trash2, User, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import type { Profesor } from '@/tipos/entidades'
import { mensajeDeError } from '@/utilidades/errores'
import { comprimirImagen } from '@/utilidades/imagen'
import { iniciales } from '@/utilidades/objetos'

import { esquemaProfesor } from './esquemaProfesor'
import type { DatosProfesor } from './esquemaProfesor'
import {
  actualizarProfesor,
  crearProfesor,
  eliminarProfesor,
  listarProfesores,
} from './serviciosProfesores'

function valoresIniciales(profesor: Profesor | null): DatosProfesor {
  return {
    nombre: profesor?.nombre ?? '',
    departamento: profesor?.departamento ?? '',
    correo: profesor?.correo ?? '',
    telefono: profesor?.telefono ?? '',
    whatsapp: profesor?.whatsapp ?? '',
    horarioOficina: profesor?.horarioOficina ?? '',
    ubicacionOficina: profesor?.ubicacionOficina ?? '',
    notas: profesor?.notas ?? '',
    foto: profesor?.foto,
  }
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function SeccionProfesores() {
  const profesores = useLiveQuery(() => listarProfesores(), [])
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [profesorEditando, setProfesorEditando] = useState<Profesor | null>(null)
  const [profesorAEliminar, setProfesorAEliminar] = useState<Profesor | null>(null)
  const entradaFoto = useRef<HTMLInputElement>(null)

  const formulario = useForm<DatosProfesor>({
    resolver: zodResolver(esquemaProfesor),
    defaultValues: valoresIniciales(null),
  })

  const foto = formulario.watch('foto')
  const errores = formulario.formState.errors

  function abrirCreacion() {
    setProfesorEditando(null)
    formulario.reset(valoresIniciales(null))
    setDialogoAbierto(true)
  }

  function abrirEdicion(profesor: Profesor) {
    setProfesorEditando(profesor)
    formulario.reset(valoresIniciales(profesor))
    setDialogoAbierto(true)
  }

  async function guardar(datos: DatosProfesor) {
    try {
      if (profesorEditando) {
        await actualizarProfesor(profesorEditando.id, datos)
        toast.success('Profesor actualizado.')
      } else {
        await crearProfesor(datos)
        toast.success('Profesor creado.')
      }

      setDialogoAbierto(false)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo guardar el profesor.'))
    }
  }

  async function manejarFoto(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo) return

    try {
      const imagen = await comprimirImagen(archivo)
      formulario.setValue('foto', imagen, { shouldDirty: true })
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo procesar la imagen.'))
    }
  }

  async function confirmarEliminacion() {
    if (!profesorAEliminar) return

    try {
      await eliminarProfesor(profesorAEliminar.id)
      toast.success('Profesor eliminado.')
      setProfesorAEliminar(null)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo eliminar el profesor.'))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {profesores?.length ?? 0} {profesores?.length === 1 ? 'profesor' : 'profesores'}
        </p>
        <Button size="sm" onClick={abrirCreacion}>
          <Plus aria-hidden="true" />
          Nuevo profesor
        </Button>
      </div>

      {profesores === undefined ? (
        <Skeleton className="h-24 w-full" />
      ) : profesores.length === 0 ? (
        <EstadoVacio
          icono={Users}
          titulo="Aún no hay profesores"
          descripcion="Agrega a tus profesores para guardar su contacto, horario de oficina y asignaturas."
          accion={
            <Button size="sm" onClick={abrirCreacion}>
              <Plus aria-hidden="true" />
              Agregar el primero
            </Button>
          }
          className="py-12"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {profesores.map((profesor) => (
            <Card key={profesor.id}>
              <CardContent className="flex items-start gap-3 py-4">
                <Avatar className="size-12">
                  {profesor.foto ? (
                    <AvatarImage src={profesor.foto} alt={`Foto de ${profesor.nombre}`} />
                  ) : null}
                  <AvatarFallback>{iniciales(profesor.nombre)}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{profesor.nombre}</p>
                      {profesor.departamento ? (
                        <p className="truncate text-xs text-muted-foreground">
                          {profesor.departamento}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Editar ${profesor.nombre}`}
                        onClick={() => abrirEdicion(profesor)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Eliminar ${profesor.nombre}`}
                        onClick={() => setProfesorAEliminar(profesor)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  {profesor.horarioOficina ? (
                    <p className="text-xs text-muted-foreground">
                      Oficina: {profesor.horarioOficina}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap gap-1 pt-1">
                    {profesor.correo ? (
                      <Button asChild size="xs" variant="outline">
                        <a href={`mailto:${profesor.correo}`}>
                          <Mail aria-hidden="true" />
                          Correo
                        </a>
                      </Button>
                    ) : null}
                    {profesor.telefono ? (
                      <Button asChild size="xs" variant="outline">
                        <a href={`tel:${profesor.telefono}`}>
                          <Phone aria-hidden="true" />
                          Llamar
                        </a>
                      </Button>
                    ) : null}
                    {profesor.whatsapp ? (
                      <Button asChild size="xs" variant="outline">
                        <a
                          href={`https://wa.me/${soloDigitos(profesor.whatsapp)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MessageCircle aria-hidden="true" />
                          WhatsApp
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{profesorEditando ? 'Editar profesor' : 'Nuevo profesor'}</DialogTitle>
            <DialogDescription>
              Guarda sus datos de contacto y horario de oficina. La foto se almacena en este
              dispositivo.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={formulario.handleSubmit(guardar)}>
            <div className="flex items-center gap-3">
              <Avatar className="size-14">
                {foto ? <AvatarImage src={foto} alt="Vista previa de la foto" /> : null}
                <AvatarFallback>
                  <User aria-hidden="true" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => entradaFoto.current?.click()}
                >
                  Subir foto
                </Button>
                {foto ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => formulario.setValue('foto', undefined, { shouldDirty: true })}
                  >
                    Quitar
                  </Button>
                ) : null}
                <input
                  ref={entradaFoto}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={manejarFoto}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nombre-profesor">Nombre</Label>
              <Input
                id="nombre-profesor"
                placeholder="Nombre y apellidos"
                {...formulario.register('nombre')}
              />
              {errores.nombre ? (
                <p className="text-xs text-destructive">{errores.nombre.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="departamento-profesor">Departamento o área</Label>
                <Input
                  id="departamento-profesor"
                  placeholder="Departamento de Matemáticas"
                  {...formulario.register('departamento')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="correo-profesor">Correo</Label>
                <Input
                  id="correo-profesor"
                  type="email"
                  placeholder="profesor@universidad.edu"
                  {...formulario.register('correo')}
                />
                {errores.correo ? (
                  <p className="text-xs text-destructive">{errores.correo.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="telefono-profesor">Teléfono</Label>
                <Input
                  id="telefono-profesor"
                  placeholder="+1 555 000 0000"
                  {...formulario.register('telefono')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="whatsapp-profesor">WhatsApp</Label>
                <Input
                  id="whatsapp-profesor"
                  placeholder="+1 555 000 0000"
                  {...formulario.register('whatsapp')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="horario-profesor">Horario de oficina</Label>
                <Input
                  id="horario-profesor"
                  placeholder="Martes 10:00-12:00, Jueves 15:00-17:00"
                  {...formulario.register('horarioOficina')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ubicacion-profesor">Ubicación de oficina</Label>
                <Input
                  id="ubicacion-profesor"
                  placeholder="Edificio B, oficina 204"
                  {...formulario.register('ubicacionOficina')}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notas-profesor">Notas</Label>
              <Textarea
                id="notas-profesor"
                placeholder="Cualquier detalle útil sobre el profesor"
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
        open={profesorAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setProfesorAEliminar(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar profesor?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará “{profesorAEliminar?.nombre}”. Esta acción no se puede deshacer.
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
