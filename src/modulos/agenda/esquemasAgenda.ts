import { z } from 'zod'

import type { DiaSemana, EstadoEvento, TipoEvento, TipoExcepcionHorario } from '@/tipos/entidades'

export const TIPOS_EVENTO: { valor: TipoEvento; etiqueta: string }[] = [
  { valor: 'examen', etiqueta: 'Examen' },
  { valor: 'tarea', etiqueta: 'Tarea' },
  { valor: 'clase_extra', etiqueta: 'Clase extra' },
  { valor: 'evento', etiqueta: 'Evento' },
]

export const ESTADOS_EVENTO: { valor: EstadoEvento; etiqueta: string }[] = [
  { valor: 'pendiente', etiqueta: 'Pendiente' },
  { valor: 'completado', etiqueta: 'Completado' },
]

export const esquemaEvento = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(1, 'El título es obligatorio.')
      .max(120, 'Máximo 120 caracteres.'),
    tipo: z.enum(['examen', 'tarea', 'clase_extra', 'evento']),
    estado: z.enum(['pendiente', 'completado']),
    asignaturaId: z.string().optional(),
    fecha: z.string().min(1, 'Indica la fecha.'),
    horaInicio: z.string().optional(),
    horaFin: z.string().optional(),
    todoElDia: z.boolean(),
    ubicacion: z.string().trim().max(120, 'Máximo 120 caracteres.').optional(),
    descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres.').optional(),
  })
  .superRefine((datos, contexto) => {
    if (!datos.todoElDia && !datos.horaInicio) {
      contexto.addIssue({
        code: 'custom',
        path: ['horaInicio'],
        message: 'Indica la hora de inicio o marca “Todo el día”.',
      })
    }

    if (!datos.todoElDia && datos.horaInicio && datos.horaFin && datos.horaFin < datos.horaInicio) {
      contexto.addIssue({
        code: 'custom',
        path: ['horaFin'],
        message: 'La hora de fin no puede ser anterior a la de inicio.',
      })
    }
  })

export type DatosEvento = z.infer<typeof esquemaEvento>

export const esquemaHorario = z
  .object({
    asignaturaId: z.string().min(1, 'Selecciona una asignatura.'),
    diaSemana: z.number().int().min(1).max(7),
    horaInicio: z.string().min(1, 'Indica la hora de inicio.'),
    horaFin: z.string().min(1, 'Indica la hora de fin.'),
    aula: z.string().trim().max(80, 'Máximo 80 caracteres.').optional(),
  })
  .refine((datos) => datos.horaFin > datos.horaInicio, {
    message: 'La hora de fin debe ser posterior a la de inicio.',
    path: ['horaFin'],
  })

export type DatosHorario = z.infer<typeof esquemaHorario>

export const esquemaExcepcion = z
  .object({
    tipo: z.enum(['cancelada', 'reprogramada']),
    nuevaHoraInicio: z.string().optional(),
    nuevaHoraFin: z.string().optional(),
    nuevaAula: z.string().trim().max(80, 'Máximo 80 caracteres.').optional(),
    motivo: z.string().trim().max(200, 'Máximo 200 caracteres.').optional(),
  })
  .superRefine((datos, contexto) => {
    if (datos.tipo === 'reprogramada') {
      if (!datos.nuevaHoraInicio) {
        contexto.addIssue({
          code: 'custom',
          path: ['nuevaHoraInicio'],
          message: 'Indica la nueva hora de inicio.',
        })
      }

      if (!datos.nuevaHoraFin) {
        contexto.addIssue({
          code: 'custom',
          path: ['nuevaHoraFin'],
          message: 'Indica la nueva hora de fin.',
        })
      }

      if (
        datos.nuevaHoraInicio &&
        datos.nuevaHoraFin &&
        datos.nuevaHoraFin <= datos.nuevaHoraInicio
      ) {
        contexto.addIssue({
          code: 'custom',
          path: ['nuevaHoraFin'],
          message: 'La hora de fin debe ser posterior a la de inicio.',
        })
      }
    }
  })

export type DatosExcepcion = z.infer<typeof esquemaExcepcion>

export function etiquetaTipoEvento(tipo: TipoEvento): string {
  return TIPOS_EVENTO.find((elemento) => elemento.valor === tipo)?.etiqueta ?? tipo
}

export function etiquetaTipoExcepcion(tipo: TipoExcepcionHorario): string {
  return tipo === 'cancelada' ? 'Cancelada' : 'Reprogramada'
}

export function esDiaSemana(valor: number): valor is DiaSemana {
  return Number.isInteger(valor) && valor >= 1 && valor <= 7
}
