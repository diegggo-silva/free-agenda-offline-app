export function descargarTexto(nombre: string, contenido: string, tipoMime: string): void {
  const archivo = new Blob([contenido], { type: tipoMime })
  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')

  enlace.href = url
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}
