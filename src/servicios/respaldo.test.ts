import { baseDatos } from '@/baseDatos/baseDatos'
import { repositorioAsignaturas, repositorioPeriodos } from '@/baseDatos/repositorios'
import { obtenerConfiguracion } from '@/servicios/configuracion'
import {
  exportarRespaldo,
  importarRespaldoDesdeTexto,
  serializarRespaldo,
} from '@/servicios/respaldo'

async function limpiarBase(): Promise<void> {
  await Promise.all(baseDatos.tables.map((tabla) => tabla.clear()))
}

const periodoEjemplo = {
  nombre: 'Semestre 2026-1',
  tipo: 'semestre' as const,
  fechaInicio: '2026-01-15',
  fechaFin: '2026-06-30',
  activo: true,
}

describe('respaldo', () => {
  beforeEach(async () => {
    await limpiarBase()
  })

  it('exporta e importa los datos correctamente', async () => {
    await obtenerConfiguracion()
    const periodo = await repositorioPeriodos.crear(periodoEjemplo)
    const asignatura = await repositorioAsignaturas.crear({
      periodoId: periodo.id,
      nombre: 'Física',
      color: '#4f46e5',
    })

    const respaldo = await exportarRespaldo()

    expect(respaldo.datos.periodos).toHaveLength(1)
    expect(respaldo.datos.asignaturas).toHaveLength(1)
    expect(respaldo.datos.asignaturas[0]?.nombre).toBe('Física')

    await limpiarBase()
    expect(await baseDatos.asignaturas.count()).toBe(0)

    await importarRespaldoDesdeTexto(serializarRespaldo(respaldo))

    expect(await baseDatos.asignaturas.count()).toBe(1)
    expect((await baseDatos.asignaturas.get(asignatura.id))?.nombre).toBe('Física')
    expect(await baseDatos.periodos.count()).toBe(1)
  })

  it('rechaza un texto que no es JSON válido', async () => {
    await expect(importarRespaldoDesdeTexto('esto no es json')).rejects.toThrow('JSON válido')
  })

  it('rechaza un archivo con formato inválido', async () => {
    await expect(importarRespaldoDesdeTexto('{"hola":true}')).rejects.toThrow(
      'formato de un respaldo',
    )
  })

  it('rechaza un respaldo de una versión más reciente', async () => {
    const respaldo = {
      aplicacion: 'super-agenda',
      versionEsquema: 999,
      exportadoEn: new Date().toISOString(),
      datos: {
        configuracion: [],
        periodos: [],
        profesores: [],
        asignaturas: [],
        horarios: [],
        excepcionesHorario: [],
        eventos: [],
        calificaciones: [],
      },
    }

    await expect(importarRespaldoDesdeTexto(JSON.stringify(respaldo))).rejects.toThrow(
      'versión más reciente',
    )
  })
})
