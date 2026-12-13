export function leerSeleccion(): string[] {
  try {
    const items: unknown = JSON.parse(sessionStorage.getItem('comparador') || '[]')
    if (!Array.isArray(items)) return []
    return [...new Set<string>(items.flatMap(item => typeof item?.id === 'string' ? [item.id] : []))].slice(0, 3)
  } catch {
    return []
  }
}

export function guardarSeleccion(ids: string[]) {
  try {
    sessionStorage.setItem('comparador', JSON.stringify(ids.map(id => ({ id }))))
  } catch {
    return
  }
}
