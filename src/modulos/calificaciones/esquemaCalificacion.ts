import { z } from 'zod'

import type { TipoEvaluacion } from '@/tipos/entidades'

export const TIPOS_EVALUACION: { valor: TipoEvaluacion; etiqueta: string }[] = [
  { valor: 'tarea', etiqueta: 'Tarea' },
  { valor: 'examen', etiqueta: 'Examen' },
  { valor: 'proyecto', etiqueta: 'Proyecto' },
  { valor: 'participacion', etiqueta: 'Participación' },
  { valor: 'otro', etiqueta: 'Otro' },
]

export const ESTADOS_EVALUACION = [
  { valor: 'pendiente', etiqueta: 'Pendiente' },
  { valor: 'calificada', etiqueta: 'Calificada' },
  { valor: 'exenta', etiqueta: 'Exenta' },
] as const

export const esquemaCalificacion = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es obligatorio.')
      .max(120, 'Máximo 120 caracteres.'),
    tipo: z.enum(['tarea', 'examen', 'proyecto', 'participacion', 'otro']),
    estado: z.enum(['pendiente', 'calificada', 'exenta']),
    valor: z.number().min(0, 'La nota no puede ser negativa.').optional(),
    notaMaxima: z
      .number()
      .positive('La nota máxima debe ser mayor que 0.')
      .max(1000, 'Máximo 1000.'),
    pesoPorcentaje: z
      .number()
      .min(0, 'El peso no puede ser negativo.')
      .max(100, 'El peso no puede superar 100.'),
    fecha: z.string().optional(),
    notas: z.string().trim().max(500, 'Máximo 500 caracteres.').optional(),
  })
  .superRefine((datos, contexto) => {
    if (datos.estado === 'calificada' && datos.valor === undefined) {
      contexto.addIssue({
        code: 'custom',
        path: ['valor'],
        message: 'Indica la nota obtenida.',
      })
    }

    if (datos.valor !== undefined && datos.valor > datos.notaMaxima) {
      contexto.addIssue({
        code: 'custom',
        path: ['valor'],
        message: 'La nota no puede superar la nota máxima.',
      })
    }
  })

export type DatosCalificacion = z.infer<typeof esquemaCalificacion>

export function etiquetaTipoEvaluacion(tipo: TipoEvaluacion): string {
  return TIPOS_EVALUACION.find((elemento) => elemento.valor === tipo)?.etiqueta ?? tipo
}
