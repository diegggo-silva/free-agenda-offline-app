import { z } from 'zod'

import type { EscalaCalificacion } from '@/tipos/entidades'

export const ESCALAS: { valor: EscalaCalificacion; etiqueta: string }[] = [
  { valor: '0-100', etiqueta: '0 a 100' },
  { valor: '0-20', etiqueta: '0 a 20' },
  { valor: '0-10', etiqueta: '0 a 10' },
  { valor: 'letras', etiqueta: 'Letras (A–F)' },
]

export const MAXIMO_POR_ESCALA_PREFERENCIAS: Record<EscalaCalificacion, number> = {
  '0-10': 10,
  '0-20': 20,
  '0-100': 100,
  letras: 100,
}

export const esquemaPreferencias = z
  .object({
    tema: z.enum(['claro', 'oscuro', 'sistema']),
    inicioSemana: z.union([z.literal(0), z.literal(1)]),
    formatoHora: z.enum(['12h', '24h']),
    escalaPorDefecto: z.enum(['0-10', '0-20', '0-100', 'letras']),
    notaMinimaAprobar: z
      .number({ error: 'Indica la nota mínima para aprobar.' })
      .min(0, 'La nota mínima no puede ser negativa.'),
    notificacionesActivas: z.boolean(),
    modoExamenDias: z
      .number({ error: 'Indica los días de aviso.' })
      .int('Usa un número entero de días.')
      .min(1, 'Avisa al menos con 1 día de anticipación.')
      .max(30, 'El máximo es 30 días.'),
  })
  .superRefine((datos, contexto) => {
    const maximo = MAXIMO_POR_ESCALA_PREFERENCIAS[datos.escalaPorDefecto]

    if (datos.notaMinimaAprobar > maximo) {
      contexto.addIssue({
        code: 'custom',
        path: ['notaMinimaAprobar'],
        message: `La nota mínima no puede superar ${maximo} en esta escala.`,
      })
    }
  })

export type DatosPreferencias = z.infer<typeof esquemaPreferencias>

export function etiquetaEscala(escala: EscalaCalificacion): string {
  return ESCALAS.find((elemento) => elemento.valor === escala)?.etiqueta ?? escala
}

export function temaParaNext(tema: DatosPreferencias['tema']): 'light' | 'dark' | 'system' {
  if (tema === 'claro') return 'light'
  if (tema === 'oscuro') return 'dark'
  return 'system'
}
