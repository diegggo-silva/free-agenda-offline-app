import { createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'

import { DisenoApp } from '@/componentes/diseno/DisenoApp'
import { Agenda } from '@/paginas/Agenda'
import { Asignaturas } from '@/paginas/Asignaturas'
import { Calificaciones } from '@/paginas/Calificaciones'
import { Configuracion } from '@/paginas/Configuracion'
import { NoEncontrada } from '@/paginas/NoEncontrada'
import { Profesores } from '@/paginas/Profesores'
import { Tablero } from '@/paginas/Tablero'

export const rutas: RouteObject[] = [
  {
    path: '/',
    element: <DisenoApp />,
    children: [
      { index: true, element: <Tablero /> },
      { path: 'agenda', element: <Agenda /> },
      { path: 'calificaciones', element: <Calificaciones /> },
      { path: 'asignaturas', element: <Asignaturas /> },
      { path: 'profesores', element: <Profesores /> },
      { path: 'configuracion', element: <Configuracion /> },
      { path: '*', element: <NoEncontrada /> },
    ],
  },
]

const base = import.meta.env.BASE_URL

export const enrutador = createBrowserRouter(rutas, {
  basename: base === '/' ? undefined : base.replace(/\/$/, ''),
})
