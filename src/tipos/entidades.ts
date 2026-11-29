export type Identificador = string

export type TipoPeriodo = 'semestre' | 'trimestre' | 'cuatrimestre' | 'personalizado'

export type EscalaCalificacion = '0-10' | '0-20' | '0-100' | 'letras'

export type DiaSemana = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type TipoEvento = 'examen' | 'tarea' | 'clase_extra' | 'evento'

export type EstadoEvento = 'pendiente' | 'completado'

export type TipoExcepcionHorario = 'cancelada' | 'reprogramada'

export type TipoEvaluacion = 'tarea' | 'examen' | 'proyecto' | 'participacion' | 'otro'

export type EstadoEvaluacion = 'pendiente' | 'calificada' | 'exenta'

export type TemaAplicacion = 'claro' | 'oscuro' | 'sistema'

export type FormatoHora = '12h' | '24h'

export interface Periodo {
  id: Identificador
  nombre: string
  tipo: TipoPeriodo
  fechaInicio: string
  fechaFin: string
  activo: boolean
  creadoEn: string
  actualizadoEn: string
}

export interface Profesor {
  id: Identificador
  nombre: string
  departamento?: string
  correo?: string
  telefono?: string
  whatsapp?: string
  horarioOficina?: string
  ubicacionOficina?: string
  notas?: string
  foto?: string
  creadoEn: string
  actualizadoEn: string
}

export interface Asignatura {
  id: Identificador
  periodoId: Identificador
  profesorId?: Identificador
  nombre: string
  codigo?: string
  color: string
  creditos?: number
  horasEstudioSemanales?: number
  aula?: string
  notaMinima?: number
  escala?: EscalaCalificacion
  creadoEn: string
  actualizadoEn: string
}

export interface Horario {
  id: Identificador
  asignaturaId: Identificador
  periodoId: Identificador
  diaSemana: DiaSemana
  horaInicio: string
  horaFin: string
  aula?: string
  notas?: string
  creadoEn: string
  actualizadoEn: string
}

export interface ExcepcionHorario {
  id: Identificador
  horarioId: Identificador
  fecha: string
  tipo: TipoExcepcionHorario
  nuevaHoraInicio?: string
  nuevaHoraFin?: string
  nuevaAula?: string
  motivo?: string
  creadoEn: string
  actualizadoEn: string
}

export interface Evento {
  id: Identificador
  periodoId: Identificador
  asignaturaId?: Identificador
  titulo: string
  tipo: TipoEvento
  inicio: string
  fin?: string
  todoElDia: boolean
  ubicacion?: string
  descripcion?: string
  recordatorioMinutos?: number
  estado: EstadoEvento
  creadoEn: string
  actualizadoEn: string
}

export interface Calificacion {
  id: Identificador
  asignaturaId: Identificador
  periodoId: Identificador
  nombre: string
  tipo: TipoEvaluacion
  valor?: number
  notaMaxima: number
  pesoPorcentaje: number
  fecha?: string
  estado: EstadoEvaluacion
  notas?: string
  creadoEn: string
  actualizadoEn: string
}

export interface Configuracion {
  id: 'app'
  periodoActivoId?: Identificador
  escalaPorDefecto: EscalaCalificacion
  notaMinimaAprobar: number
  inicioSemana: 0 | 1
  formatoHora: FormatoHora
  tema: TemaAplicacion
  notificacionesActivas: boolean
  modoExamenDias: number
  ultimoRespaldoEn?: string
  creadoEn: string
  actualizadoEn: string
}
