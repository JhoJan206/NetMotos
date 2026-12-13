import { useEffect, useState } from 'react'
import { formatCOP } from '../utils/formatCurrency'

interface FormState {
  kmMes: number
  precioGalon: number
  categoria: string
}

interface Resultados {
  costoMesGasolina: number
  costoAnoGasolina: number
  soat: number
  mantenimiento: number
  totalAno: number
  totalMes: number
}

const LITROS_POR_GALON = 3.785411784

const CATEGORIAS: Record<string, { label: string; soat: number; mantenimiento: number }> = {
  ciclomotor: { label: 'Ciclomotor registrado', soat: 124100, mantenimiento: 250000 },
  menos100: { label: 'Menos de 100cc', soat: 256200, mantenimiento: 350000 },
  '100a200': { label: '100cc a 200cc', soat: 343300, mantenimiento: 450000 },
  motocarro: { label: 'Motocarro o tricimoto', soat: 386900, mantenimiento: 600000 },
  mas200: { label: 'Más de 200cc', soat: 761400, mantenimiento: 800000 },
}

type Referencia = { slug: string, nombre: string, cc: number, rendimiento?: number }
export default function CalculadoraForm({catalogo}: {catalogo: Referencia[]}) {
  const [modelo,setModelo] = useState('')
  const [presupuesto,setPresupuesto] = useState('450000')
  const [form, setForm] = useState<FormState>({
    kmMes: 500,
    precioGalon: 16000,
    categoria: '100a200',
  })

  const [resultados, setResultados] = useState<Resultados | null>(null)

  const [rendimiento,setRendimiento] = useState('50')
  function elegir(slug: string) {
    setModelo(slug)
    setResultados(null)
    const moto = catalogo.find(m => m.slug === slug)
    if (!moto) return
    const categoria = moto.slug.includes('karguero') ? 'motocarro' : moto.cc < 100 ? 'menos100' : moto.cc <= 200 ? '100a200' : 'mas200'
    setForm(f => ({...f,categoria}))
    setRendimiento(moto.rendimiento ? String(moto.rendimiento) : '')
    setPresupuesto(String(CATEGORIAS[categoria].mantenimiento))
  }
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get('moto')
    if (slug && catalogo.some(m => m.slug === slug)) elegir(slug)
  }, [catalogo])

  const calcular = (e: React.FormEvent) => {
    e.preventDefault()

    const consumo = Number(rendimiento)
    if (!Number.isFinite(consumo) || consumo <= 0) return
    const litrosAno = (form.kmMes * 12) / consumo
    const litrosMes = form.kmMes / consumo
    const costoAnoGasolina = (litrosAno / LITROS_POR_GALON) * form.precioGalon
    const costoMesGasolina = (litrosMes / LITROS_POR_GALON) * form.precioGalon

    const categoria = CATEGORIAS[form.categoria] ?? CATEGORIAS['100a200']
    const soat = categoria.soat
    const mantenimiento = Number(presupuesto)

    setResultados({
      costoMesGasolina: Math.round(costoMesGasolina),
      costoAnoGasolina: Math.round(costoAnoGasolina),
      soat,
      mantenimiento,
      totalAno: Math.round(costoAnoGasolina + soat + mantenimiento),
      totalMes: Math.round(costoMesGasolina + soat / 12 + mantenimiento / 12),
    })
  }

  return (
    <>
      <form className="calc-form" onSubmit={calcular} onChange={() => setResultados(null)}>
        <div className="calc-field"><label htmlFor="calc-modelo">Moto de referencia</label>
          <select id="calc-modelo" value={modelo} onChange={e=>elegir(e.target.value)}>
            <option value="">Usar mis propios datos</option>
            {catalogo.map(m=><option key={m.slug} value={m.slug}>{m.nombre}</option>)}
          </select>
        </div>
        <div className="calc-field">
          <label htmlFor="calc-km">Kilómetros por mes</label>
          <input
            type="number"
            id="calc-km"
            value={form.kmMes}
            onChange={e => setForm(f => ({ ...f, kmMes: Number(e.target.value) }))}
            min={1}
            max={10000}
            required
          />
        </div>
        <div className="calc-field">
          <label htmlFor="calc-galon">Precio local del galón que usas (COP)</label>
          <input
            type="number"
            id="calc-galon"
            value={form.precioGalon}
            onChange={e => setForm(f => ({ ...f, precioGalon: Number(e.target.value) }))}
            min={1000}
            max={50000}
            required
          />
        </div>
        <div className="calc-field">
          <label htmlFor="calc-rendimiento">Rendimiento medido o estimado (km/L)</label>
          <input
            type="number"
            id="calc-rendimiento"
            value={rendimiento}
            placeholder="Ingresa tu medición"
            onChange={e=>setRendimiento(e.target.value)}
            min="0.01" step="any" required
          />
        </div>
        <div className="calc-field">
          <label htmlFor="calc-cat">Categoría del SOAT 2026</label>
          <select id="calc-cat" value={form.categoria} onChange={e => { const categoria=e.target.value; setForm(f => ({ ...f,categoria })); setPresupuesto(String(CATEGORIAS[categoria].mantenimiento)) }}>
            {Object.entries(CATEGORIAS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="calc-field"><label htmlFor="calc-mantenimiento">Tu presupuesto anual de mantenimiento (COP)</label>
          <input id="calc-mantenimiento" type="number" min="0" step="1" required value={presupuesto} onChange={e=>setPresupuesto(e.target.value)} />
        </div>
        <p>El precio del galón y el mantenimiento son ejemplos editables. Para el SOAT usamos la <a href="https://www.superfinanciera.gov.co/publicaciones/10114908/soat/">tabla de 2026</a>. El total reúne estos tres gastos.</p>
        <button type="submit" className="btn btn-primary">
          Calcular
        </button>
      </form>

      {resultados && (
        <div className="calc-results" aria-live="polite">
          <h3>Resultados Estimados</h3>
          <div className="results-grid">
            <div className="result-card">
              <span className="result-label">Gasolina / mes</span>
              <span className="result-value">{formatCOP(resultados.costoMesGasolina)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">Gasolina / año</span>
              <span className="result-value">{formatCOP(resultados.costoAnoGasolina)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">SOAT / año</span>
              <span className="result-value">{formatCOP(resultados.soat)}</span>
            </div>
            <div className="result-card">
              <span className="result-label">Mantenimiento / año</span>
              <span className="result-value">{formatCOP(resultados.mantenimiento)}</span>
            </div>
            <div className="result-card result-total">
              <span className="result-label">Total por mes</span>
              <span className="result-value">{formatCOP(resultados.totalMes)}</span>
            </div>
            <div className="result-card result-total">
              <span className="result-label">Total por año</span>
              <span className="result-value">{formatCOP(resultados.totalAno)}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
