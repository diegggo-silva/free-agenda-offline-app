import Dexie from 'dexie'
import type { EntityTable } from 'dexie'

import type {
  Asignatura,
  Calificacion,
  Configuracion,
  Evento,
  ExcepcionHorario,
  Horario,
  Periodo,
  Profesor,
} from '@/tipos/entidades'

export class BaseDatosAgenda extends Dexie {
  periodos!: EntityTable<Periodo, 'id'>
  profesores!: EntityTable<Profesor, 'id'>
  asignaturas!: EntityTable<Asignatura, 'id'>
  horarios!: EntityTable<Horario, 'id'>
  excepcionesHorario!: EntityTable<ExcepcionHorario, 'id'>
  eventos!: EntityTable<Evento, 'id'>
  calificaciones!: EntityTable<Calificacion, 'id'>
  configuracion!: EntityTable<Configuracion, 'id'>

  constructor() {
    super('super-agenda')

    this.version(1).stores({
      periodos: 'id, fechaInicio, fechaFin',
      profesores: 'id, nombre, departamento',
      asignaturas: 'id, periodoId, profesorId, nombre',
      horarios: 'id, asignaturaId, periodoId, diaSemana',
      excepcionesHorario: 'id, horarioId, fecha',
      eventos: 'id, periodoId, asignaturaId, tipo, inicio, estado',
      calificaciones: 'id, asignaturaId, periodoId, estado, fecha',
      configuracion: 'id',
    })
  }
}

export const baseDatos = new BaseDatosAgenda()
