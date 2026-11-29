import { RouterProvider } from 'react-router-dom'

import { Proveedores } from '@/aplicacion/proveedores'
import { enrutador } from '@/aplicacion/rutas'

export function App() {
  return (
    <Proveedores>
      <RouterProvider router={enrutador} />
    </Proveedores>
  )
}
