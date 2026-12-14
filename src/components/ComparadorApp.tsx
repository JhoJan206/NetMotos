import { useEffect, useState } from 'react'
import type { CollectionEntry } from 'astro:content'
import ComparadorTable from './ComparadorTable'
import { leerSeleccion, guardarSeleccion } from '../utils/seleccion'

export type MotoComparable = Pick<CollectionEntry<'motos'>['data'],
  'id' | 'slug' | 'nombre_completo' | 'cilindraje' | 'potencia_hp' | 'torque_nm' |
  'alimentacion' | 'transmision' | 'combustible' | 'capacidad_tanque_l' | 'consumo_km_l' | 'consumo_nota' |
  'peso_kg' | 'base_peso' | 'altura_asiento_mm' | 'asiento_alternativo_mm' | 'distancia_suelo_mm' |
  'suspension_delantera' | 'suspension_trasera' | 'freno_delantero' | 'freno_trasero' | 'precio_cop'>

export default function ComparadorApp({ motos }: { motos: MotoComparable[] }) {
  const [ids, setIds] = useState<string[]>([])
  const [soloDiferencias, setSoloDiferencias] = useState(false)
  useEffect(() => {
    const query = new URLSearchParams(location.search).get('motos')
    const requested = query === null ? leerSeleccion() : [...new Set(query.split(','))]
    const valid = requested.filter(id => motos.some(m => m.id === id)).slice(0, 3)
    setIds(valid)
    if (query !== null) guardarSeleccion(valid)
  }, [motos])

  function change(slot: number, id: string) {
    const next = [...ids]
    if (id) next[slot] = id
    else next.splice(slot, 1)
    const valid = next.filter(Boolean)
    setIds(valid)
    guardarSeleccion(valid)
    const url = new URL(location.href)
    if (valid.length) url.searchParams.set('motos', valid.join(','))
    else url.searchParams.delete('motos')
    history.replaceState(null, '', url)
  }
  const selected = ids.map(id => motos.find(m => m.id === id)!)
  return <>
    <div className="comparador-selector"><p className="comparador-subtitle">Elige hasta tres modelos. Puedes compartir la comparación copiando la dirección de esta página.</p>
      <div className="comparador-selects">{[0,1,2].map(i =>
        <select key={i} aria-label={'Moto ' + (i + 1)} value={ids[i] || ''} disabled={i > ids.length} onChange={e => change(i,e.target.value)}>
          <option value="">{ids[i] ? 'Quitar esta moto' : 'Selecciona una moto'}</option>
          {motos.map(m => <option key={m.id} value={m.id} disabled={ids.includes(m.id) && ids[i] !== m.id}>{m.nombre_completo}</option>)}
        </select>)}</div>
    </div>
    {selected.length > 0 && <div className="comparador-selected">
      {selected.length > 1 && <label><input type="checkbox" checked={soloDiferencias} onChange={e => setSoloDiferencias(e.target.checked)}/> Mostrar solo las diferencias</label>}
      <ComparadorTable motos={selected} diferencias={soloDiferencias && selected.length > 1} onRemove={id => change(ids.indexOf(id),'')} />
    </div>}
  </>
}
