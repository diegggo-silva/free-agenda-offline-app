import { z } from 'zod'

import type { TipoPeriodo } from '@/tipos/entidades'

export const TIPOS_PERIODO: { valor: TipoPeriodo; etiqueta: string }[] = [
  { valor: 'semestre', etiqueta: 'Semestre' },
  { valor: 'trimestre', etiqueta: 'Trimestre' },
  { valor: 'cuatrimestre', etiqueta: 'Cuatrimestre' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
]

export const esquemaPeriodo = z
  .object({
    nombre: z.string().trim().min(1, 'El nombre es obligatorio.').max(80, 'Máximo 80 caracteres.'),
    tipo: z.enum(['semestre', 'trimestre', 'cuatrimestre', 'personalizado']),
    fechaInicio: z.string().min(1, 'Indica la fecha de inicio.'),
    fechaFin: z.string().min(1, 'Indica la fecha de fin.'),
    activo: z.boolean(),
  })
  .refine((datos) => datos.fechaFin >= datos.fechaInicio, {
    message: 'La fecha de fin no puede ser anterior a la de inicio.',
    path: ['fechaFin'],
  })

export type DatosPeriodo = z.infer<typeof esquemaPeriodo>

export function etiquetaTipoPeriodo(tipo: TipoPeriodo): string {
  return TIPOS_PERIODO.find((elemento) => elemento.valor === tipo)?.etiqueta ?? tipo
}
