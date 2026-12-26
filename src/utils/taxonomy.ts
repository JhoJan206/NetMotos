import { slugify } from './slugify'

export const typeLabels: Record<string, string> = {
  Naked: 'Motos naked',
  Deportiva: 'Motos deportivas',
  Scooter: 'Scooters',
  Touring: 'Motos touring',
  Cruiser: 'Motos cruiser',
  Supermoto: 'Motos supermoto',
  'Doble Propósito': 'Motos de doble propósito',
  Clásica: 'Motos clásicas',
}

export const topicLabels: Record<string, { title: string; description: string }> = {
  Lanzamientos: { title: 'Lanzamientos de motos', description: 'Anuncios, presentaciones y novedades de modelos. Consulta las fechas, versiones y fuentes de cada publicación.' },
  Normativa: { title: 'Normativa de motos en Colombia', description: 'Artículos sobre reglamentos técnicos, requisitos y disposiciones aplicables a las motocicletas en Colombia.' },
}

export function typePath(type: string) {
  return typeLabels[type] ? '/tipos/' + slugify(type) : '/fichas-tecnicas?tipo=' + encodeURIComponent(type)
}

export function topicPath(category: string) {
  if (category === 'Guías') return '/guias'
  return topicLabels[category] ? '/temas/' + slugify(category) : '/blog?tema=' + encodeURIComponent(category)
}
