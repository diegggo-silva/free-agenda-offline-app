import { GraduationCap } from 'lucide-react'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'

export function Calificaciones() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Calificaciones"
        descripcion="Evaluaciones, promedio ponderado y simulador de notas."
      />
      <EstadoVacio
        icono={GraduationCap}
        titulo="Módulo en construcción"
        descripcion="Aquí podrás registrar evaluaciones con peso, ver tu promedio y simular la nota que necesitas."
        className="py-16"
      />
    </div>
  )
}
