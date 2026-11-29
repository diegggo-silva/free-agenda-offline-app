import { baseDatos } from '@/baseDatos/baseDatos'
import { crearRepositorio } from '@/baseDatos/repositorioBase'
import type {
  Asignatura,
  Calificacion,
  Evento,
  ExcepcionHorario,
  Horario,
  Periodo,
  Profesor,
} from '@/tipos/entidades'

export const repositorioPeriodos = crearRepositorio<Periodo>(baseDatos.periodos)
export const repositorioProfesores = crearRepositorio<Profesor>(baseDatos.profesores)
export const repositorioAsignaturas = crearRepositorio<Asignatura>(baseDatos.asignaturas)
export const repositorioHorarios = crearRepositorio<Horario>(baseDatos.horarios)
export const repositorioExcepcionesHorario = crearRepositorio<ExcepcionHorario>(
  baseDatos.excepcionesHorario,
)
export const repositorioEventos = crearRepositorio<Evento>(baseDatos.eventos)
export const repositorioCalificaciones = crearRepositorio<Calificacion>(baseDatos.calificaciones)
