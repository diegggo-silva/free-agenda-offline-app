import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { SeccionCalificaciones } from '@/modulos/calificaciones/SeccionCalificaciones'

export function Calificaciones() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Calificaciones"
        descripcion="Evaluaciones, promedio ponderado y simulador de notas."
      />
      <SeccionCalificaciones />
    </div>
  )
}
