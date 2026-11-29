import { Settings } from 'lucide-react'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'

export function Configuracion() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Configuración"
        descripcion="Preferencias generales, periodos y respaldos."
      />
      <EstadoVacio
        icono={Settings}
        titulo="Módulo en construcción"
        descripcion="Aquí ajustarás escala de notas, nota mínima para aprobar, tema y respaldos."
        className="py-16"
      />
    </div>
  )
}
