import type { Asignatura, Calificacion, EstadoEvaluacion, TipoEvaluacion } from '@/tipos/entidades'

const ETIQUETAS_TIPO: Record<TipoEvaluacion, string> = {
  tarea: 'Tarea',
  examen: 'Examen',
  proyecto: 'Proyecto',
  participacion: 'Participación',
  otro: 'Otro',
}

const ETIQUETAS_ESTADO: Record<EstadoEvaluacion, string> = {
  pendiente: 'Pendiente',
  calificada: 'Calificada',
  exenta: 'Exenta',
}

function formatearNumero(valor: number): string {
  return Number(valor.toFixed(2)).toString().replace('.', ',')
}

function escaparCampoCsv(valor: string, separador: string): string {
  if (
    valor.includes(separador) ||
    valor.includes('"') ||
    valor.includes('\n') ||
    valor.includes('\r')
  ) {
    return `"${valor.replaceAll('"', '""')}"`
  }

  return valor
}

export function generarCsvCalificaciones(params: {
  asignaturas: Asignatura[]
  calificaciones: Calificacion[]
  separador?: string
}): string {
  const { asignaturas, calificaciones, separador = ';' } = params
  const asignaturasPorId = new Map(asignaturas.map((asignatura) => [asignatura.id, asignatura]))

  const filas = calificaciones
    .map((calificacion) => {
      const asignatura = asignaturasPorId.get(calificacion.asignaturaId)
      const nota =
        calificacion.estado === 'calificada' && calificacion.valor !== undefined
          ? formatearNumero(calificacion.valor)
          : ''
      const aporte =
        calificacion.estado === 'calificada' &&
        calificacion.valor !== undefined &&
        calificacion.notaMaxima > 0
          ? formatearNumero(
              (calificacion.valor / calificacion.notaMaxima) * calificacion.pesoPorcentaje,
            )
          : ''

      return {
        orden: asignatura?.nombre ?? '',
        celdas: [
          asignatura?.nombre ?? 'Sin asignatura',
          calificacion.nombre,
          ETIQUETAS_TIPO[calificacion.tipo],
          calificacion.fecha ?? '',
          nota,
          formatearNumero(calificacion.notaMaxima),
          formatearNumero(calificacion.pesoPorcentaje),
          ETIQUETAS_ESTADO[calificacion.estado],
          aporte,
        ],
      }
    })
    .sort((a, b) => a.orden.localeCompare(b.orden) || a.celdas[1]!.localeCompare(b.celdas[1]!))

  const encabezado = [
    'Asignatura',
    'Evaluación',
    'Tipo',
    'Fecha',
    'Nota',
    'Nota máxima',
    'Peso (%)',
    'Estado',
    'Aporte (%)',
  ]

  const lineas = [
    encabezado.join(separador),
    ...filas.map((fila) =>
      fila.celdas.map((celda) => escaparCampoCsv(celda, separador)).join(separador),
    ),
  ]

  return `\uFEFF${lineas.join('\r\n')}\r\n`
}

export function generarNombreCsv(fecha: string): string {
  return `super-agenda-calificaciones-${fecha}.csv`
}
