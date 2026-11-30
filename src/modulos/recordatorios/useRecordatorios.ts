import { useEffect, useState } from 'react'

import { useLiveQuery } from 'dexie-react-hooks'

import { listarAsignaturas } from '@/modulos/asignaturas/serviciosAsignaturas'
import { listarEventos, listarExcepciones, listarHorarios } from '@/modulos/agenda/serviciosAgenda'
import { obtenerConfiguracion } from '@/servicios/configuracion'

import { generarRecordatorios } from './calculosRecordatorios'

export function useRecordatorios() {
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(new Date()), 60_000)
    return () => window.clearInterval(intervalo)
  }, [])

  return useLiveQuery(async () => {
    const configuracion = await obtenerConfiguracion()
    const periodoId = configuracion.periodoActivoId

    if (!periodoId) {
      return { configuracion, asignaturas: [], recordatorios: [] }
    }

    const [eventos, horarios, excepciones, asignaturas] = await Promise.all([
      listarEventos(periodoId),
      listarHorarios(periodoId),
      listarExcepciones(),
      listarAsignaturas(periodoId),
    ])

    return {
      configuracion,
      asignaturas,
      recordatorios: generarRecordatorios({
        eventos,
        horarios,
        excepciones,
        asignaturas,
        inicioSemana: configuracion.inicioSemana,
        formatoHora: configuracion.formatoHora,
        diasAviso: configuracion.modoExamenDias,
        ahora,
      }),
    }
  }, [ahora])
}
