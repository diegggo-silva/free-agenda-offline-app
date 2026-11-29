import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { SeccionProfesores } from '@/modulos/profesores/SeccionProfesores'

export function Profesores() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Profesores"
        descripcion="Datos de contacto, horario de oficina y asignaturas."
      />
      <SeccionProfesores />
    </div>
  )
}
