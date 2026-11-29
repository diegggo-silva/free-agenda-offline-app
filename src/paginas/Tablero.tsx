import { AlarmClock, CalendarClock, ClipboardList, Plus, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

import { EstadoVacio } from '@/componentes/diseno/EstadoVacio'
import { EncabezadoPagina } from '@/componentes/diseno/EncabezadoPagina'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function Tablero() {
  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Tablero"
        descripcion="Resumen de tu actividad académica."
        acciones={
          <>
            <Badge variant="secondary">Sin periodo activo</Badge>
            <Button asChild size="sm">
              <Link to="/asignaturas">
                <Plus aria-hidden="true" />
                Agregar asignatura
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Próximo examen o entrega</CardTitle>
            <CardDescription>Lo más cercano que tienes por delante.</CardDescription>
            <CardAction>
              <Badge variant="outline">Urgente</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <EstadoVacio
              icono={AlarmClock}
              titulo="Nada pendiente por ahora"
              descripcion="Cuando registres un examen o una entrega aparecerá aquí con su cuenta atrás."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Carga de trabajo</CardTitle>
            <CardDescription>Tareas y entregas pendientes esta semana.</CardDescription>
          </CardHeader>
          <CardContent>
            <EstadoVacio
              icono={ClipboardList}
              titulo="Semana despejada"
              descripcion="Aquí verás cuántas tareas tienes pendientes en los próximos 7 días."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Promedio del periodo</CardTitle>
            <CardDescription>Promedio ponderado general y por asignatura.</CardDescription>
            <CardAction>
              <Badge variant="outline">Sin calificaciones</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <EstadoVacio
              icono={TrendingUp}
              titulo="Aún no hay notas"
              descripcion="Registra tus evaluaciones para ver tu promedio y saber si estás aprobando."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Horario de hoy</CardTitle>
            <CardDescription>Las clases que tocan hoy según tu horario.</CardDescription>
          </CardHeader>
          <CardContent>
            <EstadoVacio
              icono={CalendarClock}
              titulo="Sin clases registradas"
              descripcion="Configura tu horario semanal para ver aquí las clases del día."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
