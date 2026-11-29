import { ahoraIso, generarId } from '@/utilidades/id'

export type EntidadBase = {
  id: string
  creadoEn: string
  actualizadoEn: string
}

export type NuevaEntidad<T extends EntidadBase> = Omit<T, 'id' | 'creadoEn' | 'actualizadoEn'>

/**
 * Interfaz mínima que necesitamos de una tabla de Dexie.
 * Evita acoplar el repositorio genérico a los tipos internos de Dexie.
 */
export type TablaBasica<T extends EntidadBase> = {
  toArray: () => Promise<T[]>
  get: (id: string) => Promise<T | undefined>
  add: (entidad: T) => Promise<string>
  put: (entidad: T) => Promise<string>
  delete: (id: string) => Promise<void>
  clear: () => Promise<void>
}

export function crearRepositorio<T extends EntidadBase>(tabla: TablaBasica<T>) {
  return {
    tabla,

    listar: (): Promise<T[]> => tabla.toArray(),

    obtener: (id: string): Promise<T | undefined> => tabla.get(id),

    crear: async (datos: NuevaEntidad<T>): Promise<T> => {
      const momento = ahoraIso()
      const entidad = {
        ...datos,
        id: generarId(),
        creadoEn: momento,
        actualizadoEn: momento,
      } as T

      await tabla.add(entidad)
      return entidad
    },

    actualizar: async (id: string, cambios: Partial<NuevaEntidad<T>>): Promise<T | undefined> => {
      const actual = await tabla.get(id)
      if (!actual) return undefined

      const actualizada = {
        ...actual,
        ...cambios,
        id: actual.id,
        creadoEn: actual.creadoEn,
        actualizadoEn: ahoraIso(),
      } as T

      await tabla.put(actualizada)
      return actualizada
    },

    eliminar: async (id: string): Promise<void> => {
      await tabla.delete(id)
    },

    limpiar: async (): Promise<void> => {
      await tabla.clear()
    },
  }
}

export type Repositorio<T extends EntidadBase> = ReturnType<typeof crearRepositorio<T>>
