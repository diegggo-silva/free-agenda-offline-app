import { esquemaCalificacion } from './esquemaCalificacion'

const base = {
  nombre: 'Examen 1',
  tipo: 'examen' as const,
  estado: 'calificada' as const,
  notaMaxima: 100,
  pesoPorcentaje: 50,
}

describe('esquema de calificación', () => {
  it('acepta una evaluación calificada válida', () => {
    const resultado = esquemaCalificacion.safeParse({ ...base, valor: 85 })

    expect(resultado.success).toBe(true)
  })

  it('exige la nota cuando el estado es calificada', () => {
    const resultado = esquemaCalificacion.safeParse(base)

    expect(resultado.success).toBe(false)
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.path).toEqual(['valor'])
    }
  })

  it('permite evaluaciones pendientes sin nota', () => {
    const resultado = esquemaCalificacion.safeParse({ ...base, estado: 'pendiente' })

    expect(resultado.success).toBe(true)
  })

  it('rechaza una nota mayor que la nota máxima', () => {
    const resultado = esquemaCalificacion.safeParse({ ...base, valor: 120 })

    expect(resultado.success).toBe(false)
    if (!resultado.success) {
      expect(resultado.error.issues.some((issue) => issue.path[0] === 'valor')).toBe(true)
    }
  })

  it('rechaza pesos mayores a 100', () => {
    const resultado = esquemaCalificacion.safeParse({ ...base, valor: 80, pesoPorcentaje: 150 })

    expect(resultado.success).toBe(false)
  })
})
