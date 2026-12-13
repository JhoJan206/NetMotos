const currency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

export function formatCOP(amount) {
  return Number.isFinite(amount) ? currency.format(amount) : 'Sin precio confirmado'
}
