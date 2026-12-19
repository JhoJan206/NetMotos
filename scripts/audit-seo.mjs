import fs from 'node:fs'
import path from 'node:path'

const site = 'https://netmotos.lat'
const root = path.resolve('dist')
const errors = []
const warnings = []
const stats = { pages:0, indexable:0, links:0, schemas:0, sitemap:0, lastmod:0, orphaned:0, images:0 }
const assert = (condition,message) => { if (!condition) errors.push(message) }
const decode = value => value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;|&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,code)=>String.fromCodePoint(Number(code)))
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(dir,entry.name)):[path.join(dir,entry.name)])
const attrs = tag => Object.fromEntries([...tag.matchAll(/\s([\w:.-]+)=(?:"([^"]*)"|'([^']*)')/g)].map(match=>[match[1],decode(match[2]??match[3])]))
const tags = (html,tag) => [...html.matchAll(new RegExp('<'+tag+'\\b[^>]*>','gi'))].map(match=>attrs(match[0]))
const route = file => { const rel=path.relative(root,file).replaceAll('\\','/'); return rel==='index.html'?'/':rel==='404.html'?'/404':'/'+rel.replace(/\/index\.html$/,'') }
const localFile = pathname => { const file=path.resolve(root,'.'+decodeURIComponent(pathname)); if(file!==root&&!file.startsWith(root+path.sep)) return null; if(fs.existsSync(file)&&fs.statSync(file).isFile())return file; const index=path.join(file,'index.html'); return fs.existsSync(index)?index:null }
const pages = new Map()
const titles = new Map()
const descriptions = new Map()

if (!fs.existsSync(root)) throw new Error('Ejecuta npm run build antes de la auditoría.')
for (const file of walk(root).filter(file=>file.endsWith('.html'))) {
  const html=fs.readFileSync(file,'utf8'), url=route(file), meta=tags(html,'meta'), links=tags(html,'link'), canonical=links.filter(link=>link.rel==='canonical'), titleMatches=[...html.matchAll(/<title>(.*?)<\/title>/gis)], title=decode(titleMatches[0]?.[1]||''), description=meta.find(item=>item.name==='description')?.content||'', noindex=meta.some(item=>item.name==='robots'&&/\bnoindex\b/.test(item.content)), anchors=tags(html,'a'), ids=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match=>decode(match[1]))), schemas=[]
  stats.pages++
  if(!noindex)stats.indexable++
  assert(titleMatches.length===1&&title.length>0,`${url}: título ausente o repetido`)
  assert(description.length>0,`${url}: descripción vacía`)
  assert((html.match(/<h1(?:\s|>)/gi)||[]).length===1,`${url}: debe tener exactamente un H1`)
  assert(canonical.length===1&&canonical[0].href===site+url,`${url}: canonical incorrecta`)
  assert(meta.find(item=>item.property==='og:url')?.content===site+url,`${url}: og:url no coincide`)
  assert(meta.find(item=>item.property==='og:title')?.content===title,`${url}: og:title no coincide`)
  assert(meta.find(item=>item.property==='og:description')?.content===description,`${url}: og:description no coincide`)
  assert(noindex===(url==='/404'),`${url}: estado noindex inesperado`)
  if(!noindex){
    assert(!titles.has(title),`${url}: título duplicado con ${titles.get(title)}`); titles.set(title,url)
    assert(!descriptions.has(description),`${url}: descripción duplicada con ${descriptions.get(description)}`); descriptions.set(description,url)
  }
  for(const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
    try{schemas.push(JSON.parse(match[1]));stats.schemas++}catch{errors.push(`${url}: JSON-LD inválido`)}
  }
  if(url.startsWith('/fichas-tecnicas/'))assert(schemas.some(schema=>schema['@type']==='Product'),`${url}: falta Product`)
  if(url.startsWith('/blog/'))assert(schemas.some(schema=>['BlogPosting','NewsArticle'].includes(schema['@type'])),`${url}: falta schema de artículo`)
  assert((url==='/')===schemas.some(schema=>schema['@type']==='WebSite'),`${url}: WebSite debe aparecer solo en inicio`)
  for(const img of tags(html,'img')){stats.images++;assert('alt' in img,`${url}: imagen sin alt`); if(img.src?.startsWith('/'))assert(localFile(new URL(img.src,site).pathname),`${url}: imagen inexistente ${img.src}`)}
  const social=meta.find(item=>item.property==='og:image')?.content
  assert(social,`${url}: falta og:image`)
  if(social?.startsWith(site+'/'))assert(localFile(new URL(social).pathname),`${url}: og:image inexistente`)
  pages.set(url,{noindex,anchors,ids,schemas,links:[]})
}

for(const [url,page] of pages){
  for(const anchor of page.anchors){
    if(!anchor.href||/^(mailto:|tel:|javascript:)/i.test(anchor.href))continue
    let target;try{target=new URL(anchor.href,site+(url==='/'?'/':url))}catch{errors.push(`${url}: URL inválida ${anchor.href}`);continue}
    if(target.origin!==site)continue
    stats.links++
    assert(target.pathname==='/'||!target.pathname.endsWith('/'),`${url}: barra final en ${anchor.href}`)
    if(pages.has(target.pathname)){
      page.links.push(target.pathname)
      if(target.hash)assert(pages.get(target.pathname).ids.has(decodeURIComponent(target.hash.slice(1))),`${url}: ancla inexistente ${anchor.href}`)
    }else assert(localFile(target.pathname),`${url}: enlace roto ${anchor.href}`)
  }
  for(const schema of page.schemas.filter(schema=>schema['@type']==='BreadcrumbList')){
    for(const item of schema.itemListElement||[]){const target=new URL(item.item);assert(pages.has(target.pathname),`${url}: breadcrumb sin destino ${item.item}`)}
    assert(schema.itemListElement?.at(-1)?.item===site+url,`${url}: breadcrumb final no coincide`)
  }
}

const reached=new Set(['/']),queue=['/']
while(queue.length){for(const target of pages.get(queue.shift())?.links||[]){if(!reached.has(target)){reached.add(target);queue.push(target)}}}
for(const [url,page] of pages)if(!page.noindex&&!reached.has(url)){stats.orphaned++;errors.push(`${url}: no es accesible desde el inicio`)}

const sitemapFiles=walk(root).filter(file=>/^sitemap-\d+\.xml$/.test(path.basename(file)))
const sitemap=new Map()
for(const file of sitemapFiles){
  for(const match of fs.readFileSync(file,'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)){
    const loc=decode(match[1].match(/<loc>(.*?)<\/loc>/)?.[1]||''), lastmod=match[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1]
    let url;try{url=new URL(loc)}catch{errors.push(`Sitemap: URL inválida ${loc}`);continue}
    assert(url.origin===site&&!url.search&&!url.hash&&(url.pathname==='/'||!url.pathname.endsWith('/')),`Sitemap: no canónica ${loc}`)
    assert(!sitemap.has(url.pathname),`Sitemap: URL duplicada ${loc}`)
    sitemap.set(url.pathname,lastmod);stats.sitemap++
    if(lastmod){stats.lastmod++;assert(!Number.isNaN(Date.parse(lastmod)),`Sitemap: lastmod inválido ${loc}`)}
    assert(pages.has(url.pathname)&&!pages.get(url.pathname).noindex,`Sitemap: URL no indexable ${loc}`)
  }
}
for(const [url,page] of pages)if(!page.noindex)assert(sitemap.has(url),`${url}: falta en sitemap`)
for(const dir of ['motos','blog'])for(const file of walk(path.join('src','content',dir)).filter(file=>/\.(yml|md)$/.test(file))){
  const raw=fs.readFileSync(file,'utf8'), field=name=>raw.match(new RegExp('^'+name+':\\s*["\']?([^"\'\\r\\n]+)','m'))?.[1]?.trim(), slug=field('slug'), date=field('actualizado')||field('date'), url=(dir==='motos'?'/fichas-tecnicas/':'/blog/')+slug
  assert(pages.has(url),`${file}: falta ruta generada`)
  if(date)assert(sitemap.get(url)?.slice(0,10)===date,`${url}: lastmod no coincide con la fuente`)
}
const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8')
assert(robots.includes('Sitemap: '+site+'/sitemap-index.xml'),'robots.txt: falta sitemap')
assert(!/^Disallow:\s*\/\s*$/im.test(robots),'robots.txt: bloqueo general de rastreo')
const vercel=JSON.parse(fs.readFileSync('vercel.json','utf8'))
assert(vercel.trailingSlash===false,'Vercel: trailingSlash debe ser false')
for(const redirect of vercel.redirects||[]){assert(redirect.permanent===true,`Redirect no permanente: ${redirect.source}`);assert(pages.has(redirect.destination)||localFile(redirect.destination),`Redirect sin destino: ${redirect.source}`)}
const index=fs.readFileSync(path.join(root,'sitemap-index.xml'),'utf8')
for(const file of sitemapFiles)assert(index.includes(site+'/'+path.basename(file)),`Sitemap index: falta ${file}`)
console.log(JSON.stringify({...stats,errors:errors.length,warnings:warnings.length},null,2))
for(const warning of warnings)console.warn(warning)
for(const error of errors)console.error(error)
if(errors.length)process.exitCode=1
