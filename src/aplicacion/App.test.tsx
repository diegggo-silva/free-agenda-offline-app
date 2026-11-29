import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'

import { Proveedores } from '@/aplicacion/proveedores'
import { rutas } from '@/aplicacion/rutas'

function renderizarRuta(ruta: string) {
  const enrutadorPrueba = createMemoryRouter(rutas, { initialEntries: [ruta] })

  return render(
    <Proveedores>
      <RouterProvider router={enrutadorPrueba} />
    </Proveedores>,
  )
}

describe('Aplicación', () => {
  it('muestra el tablero en la ruta principal', async () => {
    renderizarRuta('/')

    expect(await screen.findByRole('heading', { name: 'Tablero' })).toBeInTheDocument()
  })

  it('muestra la página no encontrada en una ruta desconocida', async () => {
    renderizarRuta('/ruta-inexistente')

    expect(
      await screen.findByRole('heading', { name: 'Esta página no existe' }),
    ).toBeInTheDocument()
  })
})
