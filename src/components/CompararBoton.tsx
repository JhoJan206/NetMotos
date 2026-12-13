import { useEffect, useState } from 'react'
import { leerSeleccion, guardarSeleccion } from '../utils/seleccion'

export default function CompararBoton({ motoId }: { motoId: string }) {
  const [ids,setIds] = useState<string[]>([])
  useEffect(() => { setIds(leerSeleccion()) }, [motoId])
  const dentro = ids.includes(motoId)
  function toggle() {
    const next = dentro ? ids.filter(id => id !== motoId) : [...ids.slice(-2), motoId]
    guardarSeleccion(next)
    setIds(next)
  }
  return <div className="hero-actions">
    <button type="button" aria-pressed={dentro} className="btn btn-primary" onClick={toggle}>{dentro ? 'Quitar del comparador' : 'Agregar al comparador'}</button>
    {ids.length > 0 && <a className="btn btn-secondary" href={'/comparador?motos=' + ids.join(',')}>Ver comparador ({ids.length})</a>}
  </div>
}
