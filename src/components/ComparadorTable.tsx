import type { MotoComparable } from './ComparadorApp'
import { formatCOP } from '../utils/formatCurrency'

const fields: [keyof MotoComparable, string, string?][] = [
  ['precio_cop','Precio de referencia'], ['cilindraje','Cilindraje','cc'], ['potencia_hp','Potencia','HP'],
  ['torque_nm','Torque','Nm'], ['alimentacion','Alimentación'], ['transmision','Transmisión'],
  ['combustible','Combustible'], ['capacidad_tanque_l','Tanque','L'], ['consumo_km_l','Rendimiento de referencia','km/L'],
  ['consumo_nota','Origen del rendimiento'],
  ['peso_kg','Peso','kg'], ['altura_asiento_mm','Asiento','mm'], ['distancia_suelo_mm','Distancia al suelo','mm'],
  ['suspension_delantera','Suspensión delantera'], ['suspension_trasera','Suspensión trasera'],
  ['freno_delantero','Freno delantero'], ['freno_trasero','Freno trasero'],
]
function value(moto: MotoComparable, key: keyof MotoComparable, unit = '') {
  const raw = moto[key]
  if (!raw) return 'Sin dato'
  if (key === 'precio_cop') return formatCOP(raw)
  if (typeof raw !== 'number') return raw
  const formatted = raw.toLocaleString('es-CO')
  if (key === 'peso_kg') return formatted + ' kg (' + (moto.base_peso || 'base sin documentar') + ')'
  if (key === 'altura_asiento_mm' && moto.asiento_alternativo_mm) return formatted + ' / ' + moto.asiento_alternativo_mm + ' mm'
  return formatted + ' ' + unit
}
export default function ComparadorTable({ motos, diferencias, onRemove }: { motos: MotoComparable[], diferencias: boolean, onRemove: (id: string) => void }) {
  return <div className="comparador-table-wrapper"><table className="comparador-table"><thead><tr>
    <th scope="col">Especificación</th>{motos.map(m => <th scope="col" key={m.id} className="moto-header-cell">
      <a href={'/fichas-tecnicas/' + m.slug}>{m.nombre_completo}</a> <button className="btn-remove" aria-label={'Quitar ' + m.nombre_completo} onClick={() => onRemove(m.id)}>×</button>
    </th>)}</tr></thead><tbody>{fields.map(([key,label,unit]) => {
      const values = motos.map(m => value(m,key,unit))
      if (diferencias && new Set(values).size === 1) return null
      return <tr key={key}><th scope="row" className="spec-label-cell">{label}</th>{values.map((v,i)=><td key={motos[i].id}>{v}</td>)}</tr>
    })}</tbody></table></div>
}
