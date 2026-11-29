export function mensajeDeError(error: unknown, porDefecto: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return porDefecto
}
