import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ElementoNavegacion = {
  ruta: string
  etiqueta: string
  icono: LucideIcon
}

export const elementosNavegacion: ElementoNavegacion[] = [
  { ruta: '/', etiqueta: 'Tablero', icono: LayoutDashboard },
  { ruta: '/agenda', etiqueta: 'Agenda', icono: CalendarDays },
  { ruta: '/calificaciones', etiqueta: 'Calificaciones', icono: GraduationCap },
  { ruta: '/asignaturas', etiqueta: 'Asignaturas', icono: BookOpen },
  { ruta: '/profesores', etiqueta: 'Profesores', icono: Users },
]

export const elementoConfiguracion: ElementoNavegacion = {
  ruta: '/configuracion',
  etiqueta: 'Configuración',
  icono: Settings,
}
