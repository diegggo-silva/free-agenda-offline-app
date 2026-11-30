// Genera los iconos PNG de la PWA a partir del diseño del icono SVG.
// Uso: npm run iconos
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIRECTORIO = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const ESCALA_SUPERMUESTREO = 4

const COLORES = {
  gradienteInicio: [124, 92, 255],
  gradienteFin: [79, 70, 229],
  blanco: [255, 255, 255],
  cabecera: [199, 210, 254],
  celdaActiva: [109, 93, 246],
  celdaSuave: [165, 180, 252],
}

function mezclar(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ]
}

function dentroDeRectanguloRedondeado(x, y, rect) {
  const { x: rx, y: ry, w, h, r } = rect
  if (x < rx || y < ry || x > rx + w || y > ry + h) return false
  const radio = Math.min(r, w / 2, h / 2)
  const cercaX = Math.min(Math.max(x, rx + radio), rx + w - radio)
  const cercaY = Math.min(Math.max(y, ry + radio), ry + h - radio)
  const dx = x - cercaX
  const dy = y - cercaY
  return dx * dx + dy * dy <= radio * radio
}

function dibujar(rect, pixeles, ancho, factor) {
  const { x, y, w, h, color } = rect
  const x0 = Math.max(0, Math.floor(x * factor))
  const x1 = Math.min(ancho, Math.ceil((x + w) * factor))
  const y0 = Math.max(0, Math.floor(y * factor))
  const y1 = Math.min(ancho, Math.ceil((y + h) * factor))

  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const centroX = (px + 0.5) / factor
      const centroY = (py + 0.5) / factor
      if (!dentroDeRectanguloRedondeado(centroX, centroY, rect)) continue
      const relleno = typeof color === 'function' ? color(centroX, centroY) : color
      const indice = (py * ancho + px) * 4
      pixeles[indice] = relleno[0]
      pixeles[indice + 1] = relleno[1]
      pixeles[indice + 2] = relleno[2]
      pixeles[indice + 3] = 255
    }
  }
}

function crearIcono({ tamano, escalaContenido, fondoRedondeado }) {
  const ancho = tamano * ESCALA_SUPERMUESTREO
  const factor = (tamano / 512) * ESCALA_SUPERMUESTREO
  const pixeles = new Uint8Array(ancho * ancho * 4)
  const transformar = (valor) => (valor - 256) * escalaContenido + 256

  dibujar(
    {
      x: 0,
      y: 0,
      w: 512,
      h: 512,
      r: fondoRedondeado ? 96 : 0,
      color: (x, y) => mezclar(COLORES.gradienteInicio, COLORES.gradienteFin, (x + y) / 1024),
    },
    pixeles,
    ancho,
    factor,
  )

  const rect = (x, y, w, h, r, color) =>
    dibujar(
      {
        x: transformar(x),
        y: transformar(y),
        w: w * escalaContenido,
        h: h * escalaContenido,
        r: r * escalaContenido,
        color,
      },
      pixeles,
      ancho,
      factor,
    )

  rect(112, 144, 288, 272, 32, COLORES.blanco)
  rect(112, 144, 288, 72, 32, COLORES.cabecera)
  rect(152, 104, 32, 80, 16, COLORES.blanco)
  rect(328, 104, 32, 80, 16, COLORES.blanco)

  const celdas = [
    [152, 256, COLORES.celdaActiva],
    [228, 256, COLORES.celdaSuave],
    [304, 256, COLORES.celdaSuave],
    [152, 324, COLORES.celdaSuave],
    [228, 324, COLORES.celdaActiva],
    [304, 324, COLORES.celdaSuave],
  ]
  for (const [x, y, color] of celdas) rect(x, y, 56, 48, 10, color)

  return reducir(pixeles, ancho, tamano, ESCALA_SUPERMUESTREO)
}

function reducir(pixeles, ancho, tamano, escala) {
  const salida = new Uint8Array(tamano * tamano * 4)
  for (let y = 0; y < tamano; y += 1) {
    for (let x = 0; x < tamano; x += 1) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let sy = 0; sy < escala; sy += 1) {
        for (let sx = 0; sx < escala; sx += 1) {
          const indice = ((y * escala + sy) * ancho + (x * escala + sx)) * 4
          r += pixeles[indice]
          g += pixeles[indice + 1]
          b += pixeles[indice + 2]
          a += pixeles[indice + 3]
        }
      }
      const total = escala * escala
      const destino = (y * tamano + x) * 4
      salida[destino] = Math.round(r / total)
      salida[destino + 1] = Math.round(g / total)
      salida[destino + 2] = Math.round(b / total)
      salida[destino + 3] = Math.round(a / total)
    }
  }
  return salida
}

function crc32(datos) {
  let crc = 0xffffffff
  for (let i = 0; i < datos.length; i += 1) {
    crc ^= datos[i]
    for (let j = 0; j < 8; j += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function trozo(tipo, contenido) {
  const nombre = Buffer.from(tipo, 'ascii')
  const cuerpo = Buffer.concat([nombre, contenido])
  const largo = Buffer.alloc(4)
  largo.writeUInt32BE(contenido.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(cuerpo))
  return Buffer.concat([largo, cuerpo, crc])
}

function codificarPng(pixeles, tamano) {
  const cabecera = Buffer.alloc(13)
  cabecera.writeUInt32BE(tamano, 0)
  cabecera.writeUInt32BE(tamano, 4)
  cabecera[8] = 8
  cabecera[9] = 6
  const filas = Buffer.alloc(tamano * (tamano * 4 + 1))
  for (let y = 0; y < tamano; y += 1) {
    const destino = y * (tamano * 4 + 1)
    filas[destino] = 0
    Buffer.from(pixeles.buffer, pixeles.byteOffset + y * tamano * 4, tamano * 4).copy(
      filas,
      destino + 1,
    )
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', cabecera),
    trozo('IDAT', deflateSync(filas, { level: 9 })),
    trozo('IEND', Buffer.alloc(0)),
  ])
}

const iconos = [
  { archivo: 'icono-192.png', tamano: 192, escalaContenido: 1, fondoRedondeado: true },
  { archivo: 'icono-512.png', tamano: 512, escalaContenido: 1, fondoRedondeado: true },
  {
    archivo: 'icono-maskable-512.png',
    tamano: 512,
    escalaContenido: 0.78,
    fondoRedondeado: false,
  },
]

for (const icono of iconos) {
  const pixeles = crearIcono(icono)
  writeFileSync(join(DIRECTORIO, icono.archivo), codificarPng(pixeles, icono.tamano))
  console.log(`Generado public/${icono.archivo}`)
}
