import { CalendarDays } from 'lucide-react'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'

export function Agenda() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Agenda" descripcion="Calendario, horario de clases y eventos." />
      <EstadoVacio
        icono={CalendarDays}
        titulo="Módulo en construcción"
        descripcion="Aquí irán el calendario semanal, el horario recurrente y las excepciones de clases."
        className="py-16"
      />
    </div>
  )
}
