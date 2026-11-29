import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas, repositorioPeriodos } from '@/baseDatos/repositorios'

import {
  crearEvento,
  crearHorario,
  eliminarHorario,
  guardarExcepcion,
  listarEventos,
  listarExcepciones,
  listarHorarios,
} from './serviciosAgenda'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

async function crearContexto() {
  const periodo = await repositorioPeriodos.crear({
    nombre: 'Semestre 2026-1',
    tipo: 'semestre',
    fechaInicio: '2026-01-15',
    fechaFin: '2026-06-30',
    activo: true,
  })

  const asignatura = await repositorioAsignaturas.crear({
    periodoId: periodo.id,
    nombre: 'Física',
    color: '#4f46e5',
  })

  return { periodo, asignatura }
}

describe('servicios de agenda', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('crea y lista eventos ordenados por fecha', async () => {
    const { periodo, asignatura } = await crearContexto()

    await crearEvento(periodo.id, {
      titulo: 'Entrega informe',
      tipo: 'tarea',
      estado: 'pendiente',
      asignaturaId: asignatura.id,
      fecha: '2026-03-20',
      horaInicio: '14:00',
      horaFin: '15:00',
      todoElDia: false,
    })

    await crearEvento(periodo.id, {
      titulo: 'Examen parcial',
      tipo: 'examen',
      estado: 'pendiente',
      asignaturaId: asignatura.id,
      fecha: '2026-03-18',
      horaInicio: '08:00',
      horaFin: '10:00',
      todoElDia: false,
    })

    const eventos = await listarEventos(periodo.id)

    expect(eventos.map((evento) => evento.titulo)).toEqual(['Examen parcial', 'Entrega informe'])
  })

  it('crea horarios y elimina sus excepciones al eliminar el horario', async () => {
    const { periodo, asignatura } = await crearContexto()

    const horario = await crearHorario(periodo.id, {
      asignaturaId: asignatura.id,
      diaSemana: 1,
      horaInicio: '08:00',
      horaFin: '10:00',
      aula: 'A1',
    })

    await guardarExcepcion(horario.id, '2026-03-16', {
      tipo: 'cancelada',
      motivo: 'Feriado',
    })

    expect(await listarHorarios(periodo.id)).toHaveLength(1)
    expect(await listarExcepciones()).toHaveLength(1)

    await eliminarHorario(horario.id)

    expect(await listarHorarios(periodo.id)).toHaveLength(0)
    expect(await listarExcepciones()).toHaveLength(0)
  })

  it('actualiza una excepción existente en lugar de duplicarla', async () => {
    const { periodo, asignatura } = await crearContexto()

    const horario = await crearHorario(periodo.id, {
      asignaturaId: asignatura.id,
      diaSemana: 1,
      horaInicio: '08:00',
      horaFin: '10:00',
    })

    await guardarExcepcion(horario.id, '2026-03-16', {
      tipo: 'cancelada',
    })

    await guardarExcepcion(horario.id, '2026-03-16', {
      tipo: 'reprogramada',
      nuevaHoraInicio: '14:00',
      nuevaHoraFin: '16:00',
    })

    const excepciones = await listarExcepciones()

    expect(excepciones).toHaveLength(1)
    expect(excepciones[0]?.tipo).toBe('reprogramada')
    expect(excepciones[0]?.nuevaHoraInicio).toBe('14:00')
  })
})
