import { Users } from 'lucide-react'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'

export function Profesores() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Profesores"
        descripcion="Datos de contacto, horario de oficina y asignaturas."
      />
      <EstadoVacio
        icono={Users}
        titulo="Módulo en construcción"
        descripcion="Aquí guardarás la ficha de cada profesor con foto, departamento y contacto rápido."
        className="py-16"
      />
    </div>
  )
}
