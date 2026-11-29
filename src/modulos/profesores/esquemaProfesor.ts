import { z } from 'zod'

export const esquemaProfesor = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  departamento: z.string().trim().max(120, 'Máximo 120 caracteres.').optional(),
  correo: z.union([z.literal(''), z.email('El correo no es válido.')]).optional(),
  telefono: z.string().trim().max(30, 'Máximo 30 caracteres.').optional(),
  whatsapp: z.string().trim().max(30, 'Máximo 30 caracteres.').optional(),
  horarioOficina: z.string().trim().max(200, 'Máximo 200 caracteres.').optional(),
  ubicacionOficina: z.string().trim().max(200, 'Máximo 200 caracteres.').optional(),
  notas: z.string().trim().max(1000, 'Máximo 1000 caracteres.').optional(),
  foto: z.string().optional(),
})

export type DatosProfesor = z.infer<typeof esquemaProfesor>
