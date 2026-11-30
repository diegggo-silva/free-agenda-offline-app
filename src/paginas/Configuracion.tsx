import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { Download, Upload } from 'lucide-react'
import { toast } from 'sonner'

import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SeccionExportaciones } from '@/modulos/exportaciones/SeccionExportaciones'
import { SeccionPeriodos } from '@/modulos/periodos/SeccionPeriodos'
import { SeccionPreferencias } from '@/modulos/configuracion/SeccionPreferencias'
import { SeccionSeguridad } from '@/modulos/configuracion/SeccionSeguridad'
import { descargarRespaldo, importarRespaldoDesdeArchivo } from '@/servicios/respaldo'
import { mensajeDeError } from '@/utilidades/errores'

export function Configuracion() {
  const entradaArchivo = useRef<HTMLInputElement>(null)
  const [importando, setImportando] = useState(false)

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
        descripcion="Preferencias generales, periodos, exportaciones y respaldos."
      />

      <SeccionPreferencias />

      <SeccionPeriodos />

      <SeccionExportaciones />

      <Card>
        <CardHeader>
          <CardTitle>Respaldo de datos</CardTitle>
          <CardDescription>
            Exporta un archivo JSON con toda tu información o restaura un respaldo anterior. Al
            importar se reemplazan los datos actuales.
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

      <SeccionSeguridad />
    </div>
  )
}
