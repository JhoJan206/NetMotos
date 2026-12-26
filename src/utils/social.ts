const profile = (id: string, label: string, value: string | undefined, hosts: string[], description: string) => {
  let url: string | undefined
  if (value) {
    try {
      const parsed = new URL(value)
      if (parsed.protocol === 'https:' && hosts.includes(parsed.hostname.toLowerCase()) && parsed.pathname.length > 1 && !parsed.username && !parsed.password) url = parsed.href
    } catch {}
  }
  return { id, label, url, description }
}

export const socialProfiles = [
  profile('tiktok', 'TikTok', import.meta.env.PUBLIC_TIKTOK_URL, ['tiktok.com', 'www.tiktok.com'], 'Videos cortos sobre novedades y datos de motocicletas.'),
  profile('facebook', 'Facebook', import.meta.env.PUBLIC_FACEBOOK_URL, ['facebook.com', 'www.facebook.com'], 'Noticias colombianas y publicaciones del portal.'),
  profile('instagram', 'Instagram', import.meta.env.PUBLIC_INSTAGRAM_URL, ['instagram.com', 'www.instagram.com'], 'Fichas visuales y novedades explicadas en formato breve.'),
]
