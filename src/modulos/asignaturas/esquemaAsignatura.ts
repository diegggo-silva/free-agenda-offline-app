import { z } from 'zod'

import type { EscalaCalificacion } from '@/tipos/entidades'

export const ESCALAS: { valor: EscalaCalificacion; etiqueta: string }[] = [
  { valor: '0-100', etiqueta: '0 a 100' },
  { valor: '0-10', etiqueta: '0 a 10' },
  { valor: '0-20', etiqueta: '0 a 20' },
  { valor: 'letras', etiqueta: 'Letras (A - F)' },
]

export const PALETA_COLORES = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#ca8a04',
  '#ea580c',
  '#dc2626',
  '#db2777',
  '#7c3aed',
  '#475569',
  '#0f172a',
]

export const esquemaAsignatura = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  codigo: z.string().trim().max(30, 'Máximo 30 caracteres.').optional(),
  periodoId: z.string().min(1, 'Selecciona un periodo.'),
  profesorId: z.string().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Selecciona un color válido.'),
  creditos: z.number().min(0, 'No puede ser negativo.').max(60, 'Máximo 60.').optional(),
  horasEstudioSemanales: z
    .number()
    .min(0, 'No puede ser negativo.')
    .max(80, 'Máximo 80.')
    .optional(),
  aula: z.string().trim().max(80, 'Máximo 80 caracteres.').optional(),
  notaMinima: z.number().min(0, 'No puede ser negativo.').max(100, 'Máximo 100.').optional(),
  escala: z.enum(['0-10', '0-20', '0-100', 'letras']).optional(),
})

export type DatosAsignatura = z.infer<typeof esquemaAsignatura>

export function etiquetaEscala(escala: EscalaCalificacion | undefined): string {
  return ESCALAS.find((elemento) => elemento.valor === escala)?.etiqueta ?? 'Predeterminada'
}
