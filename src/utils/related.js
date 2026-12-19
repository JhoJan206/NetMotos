export function normalize(text) {
  return (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const phrase = text => normalize(text).replace(/[^a-z0-9]+/g, ' ').trim()
const contains = (text, term) => Boolean(term) && (' ' + phrase(text) + ' ').includes(' ' + phrase(term) + ' ')
const linked = (body, path) => (body || '').includes('](' + path + ')')
const ignored = new Set(['motos','colombia','moto','modelo','modelos','referencia','referencias','version','versiones','2026','2027','guia','como','para','entre','sobre','desde','segun','cada','datos','precio','precios','consulta','puede'])
const terms = text => new Set(phrase(text).split(' ').filter(word => word.length >= 4 && !ignored.has(word)))

function motoScore(moto, post) {
  const title = post.title + ' ' + post.excerpt
  const body = post.body || ''
  const model = phrase(moto.modelo)
  const brandInTitle = contains(title, moto.marca)
  const brandInBody = contains(body, moto.marca)
  let score = linked(body, '/fichas-tecnicas/' + moto.slug) ? 100 : 0
  if (brandInTitle) score += 5
  else if (brandInBody) score += 2
  if (model.length >= 3 && /[a-z]/.test(model)) {
    if (contains(title, model)) score += 12
    else if (contains(body, model)) score += 7
  }
  if ((brandInTitle || brandInBody) && model.length >= 3)
    for (const word of terms(model)) if (contains(title, word)) score += 2
  return score
}

export function findRelatedPosts(moto, posts, limit = 3) {
  return posts.map(post => ({ post, score: motoScore(moto, post) }))
    .filter(entry => entry.score >= 5)
    .sort((a,b) => b.score-a.score || b.post.date.localeCompare(a.post.date) || a.post.slug.localeCompare(b.post.slug))
    .slice(0,limit).map(entry => entry.post)
}

export function findRelatedMotos(post, motos, limit = 4) {
  return motos.map(moto => ({ moto, score: motoScore(moto, post) }))
    .filter(entry => entry.score >= 7)
    .sort((a,b) => b.score-a.score || a.moto.slug.localeCompare(b.moto.slug))
    .slice(0,limit).map(entry=>entry.moto)
}

export function findRelatedArticles(post, posts, limit = 3) {
  const currentTerms = terms(post.title + ' ' + post.excerpt)
  return posts.filter(other => other.slug !== post.slug).map(other => {
    const overlap = [...terms(other.title + ' ' + other.excerpt)].filter(term => currentTerms.has(term)).length
    const score = (linked(post.body, '/blog/' + other.slug) ? 100 : 0) + (post.category === other.category ? 3 : 0) + overlap * 2
    return { other, score }
  }).filter(entry => entry.score >= 3)
    .sort((a,b) => b.score-a.score || b.other.date.localeCompare(a.other.date) || a.other.slug.localeCompare(b.other.slug))
    .slice(0,limit).map(entry=>entry.other)
}
