import { addDays, format, parseISO, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'

import type { DiaSemana } from '@/tipos/entidades'

export const DIAS_SEMANA: { valor: DiaSemana; etiqueta: string; corto: string }[] = [
  { valor: 1, etiqueta: 'Lunes', corto: 'Lun' },
  { valor: 2, etiqueta: 'Martes', corto: 'Mar' },
  { valor: 3, etiqueta: 'Miércoles', corto: 'Mié' },
  { valor: 4, etiqueta: 'Jueves', corto: 'Jue' },
  { valor: 5, etiqueta: 'Viernes', corto: 'Vie' },
  { valor: 6, etiqueta: 'Sábado', corto: 'Sáb' },
  { valor: 7, etiqueta: 'Domingo', corto: 'Dom' },
]

export function etiquetaDia(dia: DiaSemana): string {
  return DIAS_SEMANA.find((elemento) => elemento.valor === dia)?.etiqueta ?? String(dia)
}

export function inicioDeSemana(fecha: Date, inicioSemana: 0 | 1): Date {
  return startOfWeek(fecha, { weekStartsOn: inicioSemana })
}

export function diasDeLaSemana(inicio: Date): Date[] {
  return Array.from({ length: 7 }, (_, indice) => addDays(inicio, indice))
}

export function diaSemanaIso(fecha: Date): DiaSemana {
  const dia = fecha.getDay()
  return (dia === 0 ? 7 : dia) as DiaSemana
}

export function formatearFecha(fecha: string | Date, patron = 'yyyy-MM-dd'): string {
  const valor = typeof fecha === 'string' ? parseISO(fecha) : fecha
  return format(valor, patron, { locale: es })
}

export function fechaIso(fecha: Date): string {
  return format(fecha, 'yyyy-MM-dd')
}

export function combinarFechaHora(fecha: string, hora: string): string {
  return `${fecha}T${hora}`
}

export function horaDeIso(valor: string): string {
  return valor.includes('T') ? (valor.split('T')[1]?.slice(0, 5) ?? '') : ''
}

export function fechaDeIso(valor: string): string {
  return valor.split('T')[0] ?? ''
}

export function formatearRangoSemana(inicio: Date): string {
  const fin = addDays(inicio, 6)
  const mismoMes = inicio.getMonth() === fin.getMonth()

  if (mismoMes) {
    return `${format(inicio, 'd', { locale: es })} – ${format(fin, 'd MMM yyyy', { locale: es })}`
  }

  return `${format(inicio, 'd MMM', { locale: es })} – ${format(fin, 'd MMM yyyy', { locale: es })}`
}

export function formatearHora(hora: string, formato: '12h' | '24h'): string {
  if (formato === '24h') return hora

  const [horasTexto, minutos] = hora.split(':')
  const horas = Number(horasTexto)
  const sufijo = horas >= 12 ? 'p. m.' : 'a. m.'
  const hora12 = horas % 12 === 0 ? 12 : horas % 12

  return `${hora12}:${minutos ?? '00'} ${sufijo}`
}
