import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { SeccionAsignaturas } from '@/modulos/asignaturas/SeccionAsignaturas'

export function Asignaturas() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Asignaturas"
        descripcion="Tus materias, su color, profesor y periodo."
      />
      <SeccionAsignaturas />
    </div>
  )
}
