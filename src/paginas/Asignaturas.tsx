import { BookOpen } from 'lucide-react'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'

export function Asignaturas() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Asignaturas"
        descripcion="Tus materias, su color, profesor y periodo."
      />
      <EstadoVacio
        icono={BookOpen}
        titulo="Módulo en construcción"
        descripcion="Aquí crearás y editarás tus asignaturas con color, créditos y horas de estudio."
        className="py-16"
      />
    </div>
  )
}
