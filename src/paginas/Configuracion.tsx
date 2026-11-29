import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { useLiveQuery } from 'dexie-react-hooks'
import { Download, HardDrive, Upload } from 'lucide-react'
import { toast } from 'sonner'

import { baseDatos } from '@/baseDatos/baseDatos'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { descargarRespaldo, importarRespaldoDesdeArchivo } from '@/servicios/respaldo'
import { SeccionPeriodos } from '@/modulos/periodos/SeccionPeriodos'
import { mensajeDeError } from '@/utilidades/errores'

export function Configuracion() {
  const entradaArchivo = useRef<HTMLInputElement>(null)
  const [importando, setImportando] = useState(false)

  const resumen = useLiveQuery(async () => ({
    periodos: await baseDatos.periodos.count(),
    profesores: await baseDatos.profesores.count(),
    asignaturas: await baseDatos.asignaturas.count(),
    eventos: await baseDatos.eventos.count(),
    calificaciones: await baseDatos.calificaciones.count(),
  }))

  async function manejarExportacion() {
    try {
      await descargarRespaldo()
      toast.success('Respaldo exportado correctamente.')
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo exportar el respaldo.'))
    }
  }

  async function manejarImportacion(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''

    if (!archivo) return

    const confirmado = window.confirm(
      'Esto reemplazará todos los datos actuales. ¿Deseas continuar?',
    )
    if (!confirmado) return

    setImportando(true)

    try {
      await importarRespaldoDesdeArchivo(archivo)
      toast.success('Respaldo importado. Recargando la aplicación…')
      setTimeout(() => window.location.reload(), 800)
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo importar el respaldo.'))
    } finally {
      setImportando(false)
    }
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Configuración"
        descripcion="Preferencias generales, periodos y respaldos."
      />

      <SeccionPeriodos />

      <Card>
        <CardHeader>
          <CardTitle>Respaldo de datos</CardTitle>
          <CardDescription>
            Exporta un archivo JSON con toda tu información o restaura un respaldo anterior.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={manejarExportacion}>
            <Download aria-hidden="true" />
            Exportar respaldo
          </Button>
          <Button
            variant="outline"
            onClick={() => entradaArchivo.current?.click()}
            disabled={importando}
          >
            <Upload aria-hidden="true" />
            {importando ? 'Importando…' : 'Importar respaldo'}
          </Button>
          <input
            ref={entradaArchivo}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={manejarImportacion}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="size-4" aria-hidden="true" />
            Datos guardados
          </CardTitle>
          <CardDescription>
            Los datos viven en este dispositivo. Si borras la caché del navegador, se perderán:
            exporta un respaldo con frecuencia.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge variant="secondary">Periodos: {resumen?.periodos ?? 0}</Badge>
          <Badge variant="secondary">Profesores: {resumen?.profesores ?? 0}</Badge>
          <Badge variant="secondary">Asignaturas: {resumen?.asignaturas ?? 0}</Badge>
          <Badge variant="secondary">Eventos: {resumen?.eventos ?? 0}</Badge>
          <Badge variant="secondary">Calificaciones: {resumen?.calificaciones ?? 0}</Badge>
        </CardContent>
      </Card>
    </div>
  )
}
