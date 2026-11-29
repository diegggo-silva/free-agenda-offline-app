export function limpiarCamposVacios<T extends Record<string, unknown>>(datos: T): T {
  const resultado: Record<string, unknown> = {}

  for (const [clave, valor] of Object.entries(datos)) {
    if (valor === '' || valor === undefined) continue
    resultado[clave] = valor
  }

  return resultado as T
}

export function iniciales(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase()
}
