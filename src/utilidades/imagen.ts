export async function comprimirImagen(archivo: File, tamanoMaximo = 512): Promise<string> {
  const dataUrl = await leerComoDataUrl(archivo)
  const imagen = await cargarImagen(dataUrl)
  const escala = Math.min(1, tamanoMaximo / Math.max(imagen.width, imagen.height))
  const ancho = Math.max(1, Math.round(imagen.width * escala))
  const alto = Math.max(1, Math.round(imagen.height * escala))

  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto

  const contexto = lienzo.getContext('2d')
  if (!contexto) throw new Error('No se pudo procesar la imagen.')

  contexto.drawImage(imagen, 0, 0, ancho, alto)
  return lienzo.toDataURL('image/jpeg', 0.82)
}

function leerComoDataUrl(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader()
    lector.onload = () => resolve(String(lector.result))
    lector.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    lector.readAsDataURL(archivo)
  })
}

function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const imagen = new Image()
    imagen.onload = () => resolve(imagen)
    imagen.onerror = () => reject(new Error('La imagen no es válida.'))
    imagen.src = url
  })
}
