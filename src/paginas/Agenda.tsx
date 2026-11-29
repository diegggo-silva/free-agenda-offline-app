import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { SeccionAgenda } from '@/modulos/agenda/SeccionAgenda'

export function Agenda() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Agenda"
        descripcion="Calendario semanal, horario de clases y eventos."
      />
      <SeccionAgenda />
    </div>
  )
}
