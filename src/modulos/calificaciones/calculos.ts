import type { Calificacion, EscalaCalificacion } from '@/tipos/entidades'

export const MAXIMO_POR_ESCALA: Record<EscalaCalificacion, number> = {
  '0-10': 10,
  '0-20': 20,
  '0-100': 100,
  letras: 100,
}

export const NOTA_MINIMA_POR_ESCALA: Record<EscalaCalificacion, number> = {
  '0-10': 6,
  '0-20': 12,
  '0-100': 70,
  letras: 60,
}

export function maximoDeEscala(
  escala: EscalaCalificacion | undefined,
  escalaPorDefecto: EscalaCalificacion,
): number {
  return MAXIMO_POR_ESCALA[escala ?? escalaPorDefecto]
}

export function notaMinimaDeEscala(
  escala: EscalaCalificacion | undefined,
  escalaPorDefecto: EscalaCalificacion,
  notaMinimaConfigurada: number,
): number {
  if (!escala || escala === escalaPorDefecto) return notaMinimaConfigurada
  return NOTA_MINIMA_POR_ESCALA[escala]
}

export type ResumenCalificaciones = {
  promedio: number | null
  pesoCalificado: number
  pesoTotal: number
  pesoPendiente: number
  cantidadCalificadas: number
  cantidadPendientes: number
}

export function calcularResumen(
  calificaciones: Calificacion[],
  maximo: number,
): ResumenCalificaciones {
  let pesoCalificado = 0
  let acumulado = 0
  let pesoTotal = 0
  let pesoPendiente = 0
  let cantidadCalificadas = 0
  let cantidadPendientes = 0

  for (const calificacion of calificaciones) {
    if (calificacion.estado === 'exenta') continue

    pesoTotal += calificacion.pesoPorcentaje

    if (
      calificacion.estado === 'calificada' &&
      calificacion.valor !== undefined &&
      calificacion.notaMaxima > 0
    ) {
      pesoCalificado += calificacion.pesoPorcentaje
      acumulado += (calificacion.valor / calificacion.notaMaxima) * calificacion.pesoPorcentaje
      cantidadCalificadas += 1
    } else if (calificacion.estado === 'pendiente') {
      pesoPendiente += calificacion.pesoPorcentaje
      cantidadPendientes += 1
    }
  }

  const fraccion = pesoCalificado > 0 ? acumulado / pesoCalificado : null

  return {
    promedio: fraccion === null ? null : fraccion * maximo,
    pesoCalificado,
    pesoTotal,
    pesoPendiente,
    cantidadCalificadas,
    cantidadPendientes,
  }
}

export type ResultadoSimulacion =
  | { tipo: 'necesita'; notaNecesaria: number; fraccionNecesaria: number }
  | { tipo: 'ya_logrado'; notaNecesaria: number }
  | { tipo: 'imposible'; notaMaximaPosible: number }
  | { tipo: 'invalido'; mensaje: string }

export function simularNotaNecesaria(params: {
  calificaciones: Calificacion[]
  pesoNuevaEvaluacion: number
  notaObjetivo: number
  maximo: number
}): ResultadoSimulacion {
  const { calificaciones, pesoNuevaEvaluacion, notaObjetivo, maximo } = params

  if (!Number.isFinite(pesoNuevaEvaluacion) || pesoNuevaEvaluacion <= 0) {
    return { tipo: 'invalido', mensaje: 'El peso de la nueva evaluación debe ser mayor que 0.' }
  }

  if (pesoNuevaEvaluacion > 100) {
    return { tipo: 'invalido', mensaje: 'El peso no puede superar el 100%.' }
  }

  if (!Number.isFinite(notaObjetivo) || notaObjetivo < 0 || notaObjetivo > maximo) {
    return { tipo: 'invalido', mensaje: 'La nota objetivo está fuera de la escala.' }
  }

  if (maximo <= 0) {
    return { tipo: 'invalido', mensaje: 'La escala de calificación no es válida.' }
  }

  let pesoCalificado = 0
  let acumulado = 0

  for (const calificacion of calificaciones) {
    if (
      calificacion.estado === 'calificada' &&
      calificacion.valor !== undefined &&
      calificacion.notaMaxima > 0
    ) {
      pesoCalificado += calificacion.pesoPorcentaje
      acumulado += (calificacion.valor / calificacion.notaMaxima) * calificacion.pesoPorcentaje
    }
  }

  const pesoFinal = pesoCalificado + pesoNuevaEvaluacion
  const objetivoFraccion = notaObjetivo / maximo
  const requerido = (objetivoFraccion * pesoFinal - acumulado) / pesoNuevaEvaluacion

  if (requerido <= 0) {
    return { tipo: 'ya_logrado', notaNecesaria: 0 }
  }

  if (requerido > 1) {
    const maximoPosibleFraccion = (acumulado + pesoNuevaEvaluacion) / pesoFinal
    return { tipo: 'imposible', notaMaximaPosible: maximoPosibleFraccion * maximo }
  }

  return {
    tipo: 'necesita',
    notaNecesaria: requerido * maximo,
    fraccionNecesaria: requerido,
  }
}

export function notaALetra(porcentaje: number): string {
  if (porcentaje >= 90) return 'A'
  if (porcentaje >= 80) return 'B'
  if (porcentaje >= 70) return 'C'
  if (porcentaje >= 60) return 'D'
  return 'F'
}

export function formatearNota(valor: number, escala: EscalaCalificacion | undefined): string {
  if (escala === 'letras') return notaALetra(valor)
  return valor.toFixed(1).replace(/\.0$/, '')
}

export type EstadoAprobacion = 'sin_datos' | 'aprobando' | 'en_riesgo' | 'reprobando'

export function calcularEstadoAprobacion(
  promedio: number | null,
  notaMinima: number,
): EstadoAprobacion {
  if (promedio === null) return 'sin_datos'
  if (promedio >= notaMinima) return 'aprobando'
  if (promedio >= notaMinima * 0.85) return 'en_riesgo'
  return 'reprobando'
}
