import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { listarAsignaturas } from '@/modulos/asignaturas/serviciosAsignaturas'
import { listarPeriodos } from '@/modulos/periodos/serviciosPeriodos'
import { obtenerConfiguracion } from '@/servicios/configuracion'

import { ListaHorarioSemanal } from './ListaHorarioSemanal'
import { SemanaAgenda } from './SemanaAgenda'
import { listarEventos, listarExcepciones, listarHorarios } from './serviciosAgenda'

export function SeccionAgenda() {
  const periodos = useLiveQuery(() => listarPeriodos(), [])
  const configuracion = useLiveQuery(() => obtenerConfiguracion(), [])
  const asignaturas = useLiveQuery(() => listarAsignaturas(), [])

  const periodoId = configuracion?.periodoActivoId ?? periodos?.[0]?.id

  const eventos = useLiveQuery(
    () => (periodoId ? listarEventos(periodoId) : Promise.resolve([])),
    [periodoId],
  )
  const horarios = useLiveQuery(
    () => (periodoId ? listarHorarios(periodoId) : Promise.resolve([])),
    [periodoId],
  )
  const excepciones = useLiveQuery(() => listarExcepciones(), [])

  if (periodos === undefined || configuracion === undefined || asignaturas === undefined) {
    return <Skeleton className="h-40 w-full" />
  }

  if (periodos.length === 0 || !periodoId) {
    return (
      <EstadoVacio
        icono={CalendarDays}
        titulo="Primero crea un periodo"
        descripcion="La agenda necesita un periodo académico activo para organizar horarios y eventos."
        accion={
          <Button asChild size="sm">
            <Link to="/configuracion">Ir a Configuración</Link>
          </Button>
        }
        className="py-12"
      />
    )
  }

  const asignaturasPeriodo = asignaturas.filter((asignatura) => asignatura.periodoId === periodoId)
  const inicioSemana = configuracion.inicioSemana
  const formatoHora = configuracion.formatoHora

  return (
    <Tabs defaultValue="semana" className="space-y-4">
      <TabsList>
        <TabsTrigger value="semana">Semana</TabsTrigger>
        <TabsTrigger value="horario">Horario</TabsTrigger>
      </TabsList>

      <TabsContent value="semana">
        <SemanaAgenda
          eventos={eventos ?? []}
          horarios={horarios ?? []}
          excepciones={excepciones ?? []}
          asignaturas={asignaturasPeriodo}
          periodoId={periodoId}
          inicioSemana={inicioSemana}
          formatoHora={formatoHora}
        />
      </TabsContent>

      <TabsContent value="horario">
        <ListaHorarioSemanal
          horarios={horarios ?? []}
          asignaturas={asignaturasPeriodo}
          periodoId={periodoId}
          formatoHora={formatoHora}
        />
      </TabsContent>
    </Tabs>
  )
}
